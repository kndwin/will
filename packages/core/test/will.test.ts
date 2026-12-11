import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { Deferred, Effect, Fiber, Layer, Match, Schedule, Schema } from "effect"
import { SqlClient } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import { getDeclaredStacks, getRecordedStack, getStackText } from "../src/feature/call-stack/call-stack.pure.ts"
import * as Command from "../src/feature/command/command.make.ts"
import * as Event from "../src/platform/event/event.make.ts"
import * as Reaction from "../src/feature/reaction/reaction.make.ts"
import { WillMigration } from "../registry/table/effect-sql-sqlite/will.migration.ts"
import { UnknownEventError } from "../src/platform/will/will.schema.ts"
import { Will } from "../src/platform/will/will.service.ts"

class InvoiceNotOpenError extends Schema.TaggedError<InvoiceNotOpenError>()("InvoiceNotOpenError", {
  invoiceId: Schema.String
}) {}

class InvoiceIssuedEvent extends Event.Service<InvoiceIssuedEvent>()("InvoiceIssued", {
  payload: { invoiceId: Schema.String, total: Schema.Number },
  key: (payload) => payload.invoiceId
}) {}

class InvoicePaidEvent extends Event.Service<InvoicePaidEvent>()("InvoicePaid", {
  payload: { invoiceId: Schema.String, amount: Schema.Number },
  key: (payload) => payload.invoiceId
}) {}

class ReceiptSentEvent extends Event.Service<ReceiptSentEvent>()("ReceiptSent", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
}) {}

class IssueInvoiceCommand extends Command.Service<IssueInvoiceCommand>()("IssueInvoice", {
  payload: { invoiceId: Schema.String, total: Schema.Number },
  events: [InvoiceIssuedEvent]
}) {}

class PayInvoiceCommand extends Command.Service<PayInvoiceCommand>()("PayInvoice", {
  payload: { invoiceId: Schema.String },
  events: [InvoicePaidEvent],
  error: InvoiceNotOpenError
}) {}

class SendReceiptReaction extends Reaction.Service<SendReceiptReaction>()("SendReceipt", {
  on: InvoicePaidEvent,
  events: [ReceiptSentEvent]
}) {}

const IssueInvoiceCommandHandler = Layer.succeed(IssueInvoiceCommand, ({ payload }) =>
  Effect.succeed([InvoiceIssuedEvent.make(payload)])
)

const PayInvoiceCommandHandler = PayInvoiceCommand.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const rows = yield* Effect.orDie(
      sql<{ total: number }>`SELECT total FROM invoices WHERE id = ${payload.invoiceId} AND status = 'open'`
    )
    const invoice = rows[0]
    if (invoice === undefined) {
      return yield* new InvoiceNotOpenError({ invoiceId: payload.invoiceId })
    }
    return [InvoicePaidEvent.make({ invoiceId: payload.invoiceId, amount: invoice.total })]
  })
)

const withSql = <A, E>(run: (sql: SqlClient.SqlClient) => Effect.Effect<A, E>) =>
  Effect.flatMap(SqlClient.SqlClient, run)

const InvoiceIssuedEventHandler = InvoiceIssuedEvent.toLayer(({ payload }) =>
  withSql(
    (sql) => sql`INSERT INTO invoices (id, total, status) VALUES (${payload.invoiceId}, ${payload.total}, 'open')`
  )
)

const InvoicePaidEventHandler = InvoicePaidEvent.toLayer(({ payload }) =>
  withSql((sql) => sql`UPDATE invoices SET status = 'paid' WHERE id = ${payload.invoiceId}`)
)

const ReceiptSentEventHandler = ReceiptSentEvent.toLayer(({ payload }) =>
  withSql((sql) => sql`INSERT INTO receipts (invoice_id) VALUES (${payload.invoiceId})`)
)

const sent: Array<string> = []

const flaky = { failures: 0 }

const SendReceiptReactionHandler = Layer.succeed(SendReceiptReaction, ({ cause }) =>
  Effect.gen(function* () {
    if (flaky.failures > 0) {
      flaky.failures -= 1
      return yield* new InvoiceNotOpenError({ invoiceId: cause.payload.invoiceId })
    }
    sent.push(cause.payload.invoiceId)
    return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
  })
)

const WritesThenFailsReactionHandler = Layer.succeed(SendReceiptReaction, ({ cause }) =>
  withSql((sql) => sql`INSERT INTO receipts (invoice_id) VALUES (${cause.payload.invoiceId})`).pipe(
    Effect.orDie,
    Effect.andThen(new InvoiceNotOpenError({ invoiceId: cause.payload.invoiceId }))
  )
)

const gate = { opened: Deferred.makeUnsafe<void>() }

const WaitsReactionHandler = Layer.succeed(SendReceiptReaction, ({ cause }) =>
  Effect.gen(function* () {
    yield* Effect.orDie(withSql((sql) => sql`SELECT COUNT(*) AS count FROM invoices`))
    yield* Deferred.await(gate.opened)
    return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
  })
)

const invoice = {
  commands: [IssueInvoiceCommand, PayInvoiceCommand],
  reactions: [SendReceiptReaction]
} as const

const Tables = Layer.effectDiscard(
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* WillMigration
    yield* sql`CREATE TABLE invoices (id text PRIMARY KEY, total integer NOT NULL, status text NOT NULL)`
    yield* sql`CREATE TABLE receipts (invoice_id text PRIMARY KEY)`
  })
)

const makeReactionHandler = (durable: boolean) =>
  Match.value(durable).pipe(
    Match.when(true, () => SendReceiptReactionHandler.pipe(SendReceiptReaction.durable({ retry: Schedule.recurs(2) }))),
    Match.orElse(() => SendReceiptReactionHandler)
  )

const makeInterrupted = (status: string) =>
  Layer.effectDiscard(
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient
      yield* sql`INSERT INTO invoices (id, total, status) VALUES ('inv_9', 70, 'paid')`
      yield* sql`INSERT INTO will_commands (id, tag, payload, "createdAt") VALUES ('cmd_9', 'PayInvoice', '{}', 1)`
      yield* sql`
        INSERT INTO will_events (id, tag, key, payload, "commandId", "reactionId", "createdAt")
        VALUES ('evt_0', 'InvoicePaid', 'inv_9', '{"invoiceId":"inv_9","amount":70}', 'cmd_9', NULL, 1)`
      yield* sql`
        INSERT INTO will_reactions (id, tag, "eventId", "commandId", status, error, "createdAt")
        VALUES ('rxn_9', 'SendReceipt', 'evt_0', 'cmd_9', ${status}, NULL, 1)`
    })
  )

const makeLayer = (
  durable: boolean,
  before: Layer.Layer<never, unknown, SqlClient.SqlClient> = Layer.empty,
  reactionHandler: Layer.Layer<SendReceiptReaction> = makeReactionHandler(durable)
) =>
  Will.layer(invoice).pipe(
    Layer.provide([
      IssueInvoiceCommandHandler,
      PayInvoiceCommandHandler,
      reactionHandler,
      InvoiceIssuedEventHandler,
      InvoicePaidEventHandler,
      ReceiptSentEventHandler
    ]),
    Layer.provideMerge(before),
    Layer.provideMerge(Tables),
    Layer.provideMerge(SqliteClient.layer({ filename: ":memory:" })),
    Layer.provide(WorkflowEngine.layerMemory)
  )

const makeRetriedLayer = (retry: ReturnType<typeof Will.durableRetry>) =>
  Will.layer(invoice).pipe(
    Layer.provide([
      IssueInvoiceCommandHandler,
      PayInvoiceCommandHandler,
      SendReceiptReactionHandler.pipe(SendReceiptReaction.durable({ retry: Schedule.spaced("1 hour") })),
      InvoiceIssuedEventHandler,
      InvoicePaidEventHandler,
      ReceiptSentEventHandler,
      retry
    ]),
    Layer.provideMerge(Tables),
    Layer.provideMerge(SqliteClient.layer({ filename: ":memory:" })),
    Layer.provide(WorkflowEngine.layerMemory)
  )

describe("Will", () => {
  it.effect("writes a command's events and their rows together, so a read after it sees them", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      // Act
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_1", total: 1200 })
      const rows = yield* sql`SELECT id, total, status FROM invoices`
      // Assert
      assert.deepStrictEqual(rows, [{ id: "inv_1", total: 1200, status: "open" }])
    }).pipe(Effect.provide(makeLayer(false)))
  )

  it.effect("writes nothing when the handler fails", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      // Act
      const error = yield* Effect.flip(will.dispatch(PayInvoiceCommand, { invoiceId: "missing" }))
      const log = yield* will.log
      // Assert
      assert.strictEqual(error._tag, "InvoiceNotOpenError")
      assert.deepStrictEqual([log.commands.length, log.events.length], [0, 0])
    }).pipe(Effect.provide(makeLayer(false)))
  )

  it.effect("appends events as facts: their rows are written and logged under one append, and no reaction runs", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      // Act
      const appended = yield* will.append([
        InvoiceIssuedEvent.make({ invoiceId: "inv_5", total: 90 }),
        InvoicePaidEvent.make({ invoiceId: "inv_5", amount: 90 })
      ])
      yield* will.idle
      const log = yield* will.log
      const invoices = yield* sql`SELECT id, status FROM invoices`
      const receipts = yield* sql`SELECT invoice_id FROM receipts`
      // Assert
      assert.deepStrictEqual(invoices, [{ id: "inv_5", status: "paid" }])
      assert.deepStrictEqual(receipts, [])
      assert.deepStrictEqual(
        log.commands.map((command) => [command.tag, command.payload]),
        [["will.append", '{"react":false}']]
      )
      assert.deepStrictEqual(
        log.events.map((event) => [event.tag, event.commandId]),
        [
          ["InvoiceIssued", appended.commandId],
          ["InvoicePaid", appended.commandId]
        ]
      )
      assert.deepStrictEqual(log.reactions, [])
    }).pipe(Effect.provide(makeLayer(false)))
  )

  it.effect("runs the reactions of appended events when asked to", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      yield* will.append([InvoiceIssuedEvent.make({ invoiceId: "inv_6", total: 40 })])
      // Act
      yield* will.append([InvoicePaidEvent.make({ invoiceId: "inv_6", amount: 40 })], { react: true })
      yield* will.idle
      const receipts = yield* sql`SELECT invoice_id FROM receipts`
      // Assert
      assert.deepStrictEqual(receipts, [{ invoice_id: "inv_6" }])
    }).pipe(Effect.provide(makeLayer(false)))
  )

  it.effect("refuses to append an event no command or reaction declares, and writes nothing", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const stray = Event.Service<unknown>()("Stray", { payload: { id: Schema.String }, key: (payload) => payload.id })
      // Act
      const error = yield* Effect.flip(
        will.append([InvoiceIssuedEvent.make({ invoiceId: "inv_7", total: 1 }), stray.make({ id: "x" })])
      )
      const log = yield* will.log
      // Assert
      assert.deepStrictEqual(error, new UnknownEventError({ tag: "Stray" }))
      assert.deepStrictEqual([log.commands.length, log.events.length], [0, 0])
    }).pipe(Effect.provide(makeLayer(false)))
  )

  it.effect("runs a reaction after its event, and ties the events it returns back to the command", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_2", total: 300 })
      // Act
      const paid = yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_2" })
      yield* will.idle
      const log = yield* will.log
      const receipts = yield* sql`SELECT invoice_id FROM receipts`
      const command = log.commands.find((row) => row.id === paid.commandId)!
      // Assert
      assert.deepStrictEqual(receipts, [{ invoice_id: "inv_2" }])
      assert.strictEqual(
        getStackText({ lines: getRecordedStack({ command, events: log.events, reactions: log.reactions }) }),
        [
          "PayInvoice                       command",
          "└─ InvoicePaid                   event",
          "   └─ SendReceipt                reaction  done",
          "      └─ ReceiptSent             event"
        ].join("\n")
      )
    }).pipe(Effect.provide(makeLayer(false)))
  )

  it.effect("writes nothing from a plain reaction that fails, and records why", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_3", total: 300 })
      // Act
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_3" })
      yield* will.idle
      const log = yield* will.log
      const receipts = yield* sql`SELECT invoice_id FROM receipts`
      // Assert
      assert.deepStrictEqual(receipts, [])
      assert.deepStrictEqual(
        log.reactions.map((row) => row.status),
        ["failed"]
      )
      assert.deepStrictEqual(
        log.events.map((row) => row.tag),
        ["InvoiceIssued", "InvoicePaid"]
      )
    }).pipe(Effect.provide(makeLayer(false, Layer.empty, WritesThenFailsReactionHandler)))
  )

  it.live("runs a plain reaction in one transaction, so a command waits until it commits", () =>
    Effect.gen(function* () {
      // Arrange
      gate.opened = yield* Deferred.make<void>()
      const will = yield* Will
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_4", total: 300 })
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_4" })
      yield* Effect.yieldNow
      // Act
      const issuing = yield* Effect.forkChild(will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_5", total: 50 }))
      yield* Effect.sleep("20 millis")
      const waited = issuing.pollUnsafe() === undefined
      yield* Deferred.succeed(gate.opened, undefined)
      yield* Fiber.join(issuing)
      yield* will.idle
      const log = yield* will.log
      // Assert
      assert.isTrue(waited)
      assert.deepStrictEqual(
        log.events.map((row) => row.tag),
        ["InvoiceIssued", "InvoicePaid", "ReceiptSent", "InvoiceIssued"]
      )
    }).pipe(Effect.provide(makeLayer(false, Layer.empty, WaitsReactionHandler)))
  )

  it.effect("runs a durable reaction as a workflow", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_3", total: 50 })
      // Act
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_3" })
      yield* will.idle
      const log = yield* will.log
      const receipts = yield* sql`SELECT invoice_id FROM receipts`
      // Assert
      assert.deepStrictEqual(receipts, [{ invoice_id: "inv_3" }])
      assert.deepStrictEqual(
        log.reactions.map((row) => [row.tag, row.status]),
        [["SendReceipt", "done"]]
      )
      assert.include(sent, "inv_3")
    }).pipe(Effect.provide(makeLayer(true)))
  )

  it.effect("retries a durable reaction on its schedule until it succeeds", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      flaky.failures = 2
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_4", total: 50 })
      // Act
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_4" })
      yield* will.idle
      const log = yield* will.log
      // Assert
      assert.strictEqual(flaky.failures, 0)
      assert.deepStrictEqual(
        log.reactions.map((row) => [row.tag, row.status]),
        [["SendReceipt", "done"]]
      )
      assert.include(sent, "inv_4")
    }).pipe(Effect.provide(makeLayer(true)))
  )

  it.live("retries a durable reaction on the schedule the world gives, over its own", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      flaky.failures = 2
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_8", total: 20 })
      // Act
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_8" })
      yield* will.idle
      const log = yield* will.log
      // Assert
      assert.strictEqual(flaky.failures, 0)
      assert.deepStrictEqual(
        log.reactions.map((row) => [row.tag, row.status]),
        [["SendReceipt", "done"]]
      )
    }).pipe(Effect.provide(makeRetriedLayer(Will.durableRetry(Schedule.recurs(2)))))
  )

  it.live("gives up on a durable reaction when the world's schedule for it runs out", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      flaky.failures = 1
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_9", total: 20 })
      // Act
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_9" })
      yield* will.idle
      const log = yield* will.log
      // Assert
      assert.strictEqual(flaky.failures, 0)
      assert.deepStrictEqual(
        log.reactions.map((row) => [row.tag, row.status]),
        [["SendReceipt", "failed"]]
      )
    }).pipe(
      Effect.provide(makeRetriedLayer(Will.durableRetry(Schedule.recurs(0), { reactions: [SendReceiptReaction] })))
    )
  )

  it.effect("runs a reaction that was pending when the process stopped", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      // Act
      yield* will.idle
      const log = yield* will.log
      const receipts = yield* sql`SELECT invoice_id FROM receipts`
      // Assert
      assert.deepStrictEqual(receipts, [{ invoice_id: "inv_9" }])
      assert.deepStrictEqual(
        log.reactions.map((row) => [row.id, row.status]),
        [["rxn_9", "done"]]
      )
      assert.deepStrictEqual(
        log.events.map((row) => [row.tag, row.reactionId]),
        [
          ["InvoicePaid", null],
          ["ReceiptSent", "rxn_9"]
        ]
      )
    }).pipe(Effect.provide(makeLayer(false, makeInterrupted("pending"))))
  )

  it.effect("runs a durable reaction again when the process stopped while it ran", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      // Act
      yield* will.idle
      const log = yield* will.log
      // Assert
      assert.deepStrictEqual(
        log.reactions.map((row) => [row.id, row.status]),
        [["rxn_9", "done"]]
      )
    }).pipe(Effect.provide(makeLayer(true, makeInterrupted("running"))))
  )

  it.effect("fails a plain reaction that was running when the process stopped, without running it again", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      // Act
      yield* will.idle
      const log = yield* will.log
      const receipts = yield* sql`SELECT invoice_id FROM receipts`
      // Assert
      assert.deepStrictEqual(receipts, [])
      assert.deepStrictEqual(
        log.reactions.map((row) => [row.id, row.status, row.error]),
        [["rxn_9", "failed", "Interrupted: the process stopped while this reaction ran"]]
      )
    }).pipe(Effect.provide(makeLayer(false, makeInterrupted("running"))))
  )
})

describe("Will.makeGraph", () => {
  it("declares the same call stack the log records", () => {
    // Arrange
    const graph = Will.makeGraph(invoice)
    // Act
    const stacks = getDeclaredStacks({ graph }).map((lines) => getStackText({ lines }))
    // Assert
    assert.strictEqual(
      stacks[1],
      [
        "PayInvoice                       command",
        "└─ InvoicePaid                   event",
        "   └─ SendReceipt                reaction",
        "      └─ ReceiptSent             event"
      ].join("\n")
    )
  })
})
