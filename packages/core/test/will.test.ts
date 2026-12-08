import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { Effect, Exit, Layer, Match, Schedule, Schema } from "effect"
import { SqlClient } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import { getDeclaredStacks, getRecordedStack, getStackText } from "../src/feature/call-stack/call-stack.pure.ts"
import * as Command from "../src/feature/command/command.make.ts"
import * as Event from "../src/platform/event/event.make.ts"
import * as Projection from "../src/feature/projection/projection.make.ts"
import * as Reaction from "../src/feature/reaction/reaction.make.ts"
import * as Module from "../src/platform/module/module.make.ts"
import { WillMigration } from "../registry/table/effect-sql-sqlite/will.migration.ts"
import { Will } from "../src/platform/will/will.service.ts"

class InvoiceNotOpenError extends Schema.TaggedError<InvoiceNotOpenError>()("InvoiceNotOpenError", {
  invoiceId: Schema.String
}) {}

const InvoiceIssuedEvent = Event.make("InvoiceIssued", {
  payload: { invoiceId: Schema.String, total: Schema.Number },
  key: (payload) => payload.invoiceId
})

const InvoicePaidEvent = Event.make("InvoicePaid", {
  payload: { invoiceId: Schema.String, amount: Schema.Number },
  key: (payload) => payload.invoiceId
})

const ReceiptSentEvent = Event.make("ReceiptSent", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
})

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

const InvoiceProjection = Projection.make([InvoiceIssuedEvent, InvoicePaidEvent], (sql) => ({
  InvoiceIssued: ({ payload }) =>
    sql`INSERT INTO invoices (id, total, status) VALUES (${payload.invoiceId}, ${payload.total}, 'open')`,
  InvoicePaid: ({ payload }) => sql`UPDATE invoices SET status = 'paid' WHERE id = ${payload.invoiceId}`
}))

const ReceiptProjection = Projection.make([ReceiptSentEvent], (sql) => ({
  ReceiptSent: ({ payload }) => sql`INSERT INTO receipts (invoice_id) VALUES (${payload.invoiceId})`
}))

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

const InvoiceModule = Module.make("invoice", {
  commands: [IssueInvoiceCommand, PayInvoiceCommand],
  projections: [InvoiceProjection, ReceiptProjection],
  reactions: [SendReceiptReaction]
})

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

const makeLayer = (durable: boolean, before: Layer.Layer<never, unknown, SqlClient.SqlClient> = Layer.empty) =>
  Will.layer([InvoiceModule]).pipe(
    Layer.provide([IssueInvoiceCommandHandler, PayInvoiceCommandHandler, makeReactionHandler(durable)]),
    Layer.provideMerge(before),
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

describe("Module.makeGraph", () => {
  it.effect("refuses a module with an event nothing projects", () =>
    Effect.gen(function* () {
      // Arrange
      const module = Module.make("invoice", { ...InvoiceModule, projections: [] })
      const layer = Will.layer([module]).pipe(Layer.provide(SqliteClient.layer({ filename: ":memory:" })))
      // Act
      const exit = yield* Effect.exit(Layer.build(layer))
      // Assert
      assert.strictEqual(Exit.hasDies(exit), true)
    }).pipe(Effect.scoped)
  )

  it("declares the same call stack the log records", () => {
    // Arrange
    const graph = Module.makeGraph(InvoiceModule)
    // Act
    const stacks = getDeclaredStacks({ graph }).map((lines) => getStackText({ lines }))
    // Assert
    assert.strictEqual(
      stacks[1],
      [
        "PayInvoice                       command",
        "└─ InvoicePaid                   event     projected",
        "   └─ SendReceipt                reaction",
        "      └─ ReceiptSent             event     projected"
      ].join("\n")
    )
  })
})
