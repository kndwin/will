import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { Effect, Exit, Layer, Match, Schedule, Schema } from "effect"
import { SqlClient } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import { getDeclaredStacks, getRecordedStack, getStackText } from "../src/feature/call-stack/call-stack.pure.ts"
import * as CommandHandler from "../src/feature/command/command-handler.make.ts"
import * as Command from "../src/feature/command/command.make.ts"
import * as Event from "../src/platform/event/event.make.ts"
import * as Projection from "../src/feature/projection/projection.make.ts"
import * as Durable from "../src/feature/reaction/durable.make.ts"
import * as ReactionHandler from "../src/feature/reaction/reaction-handler.make.ts"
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

const IssueInvoiceCommand = Command.make("IssueInvoice", {
  payload: { invoiceId: Schema.String, total: Schema.Number },
  events: [InvoiceIssuedEvent]
})

const PayInvoiceCommand = Command.make("PayInvoice", {
  payload: { invoiceId: Schema.String },
  events: [InvoicePaidEvent],
  error: InvoiceNotOpenError
})

const IssueInvoiceCommandHandler = CommandHandler.make(IssueInvoiceCommand, ({ payload }) =>
  Effect.succeed([InvoiceIssuedEvent.make(payload)])
)

const PayInvoiceCommandHandler = CommandHandler.make(PayInvoiceCommand, ({ payload }) =>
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

const makeModule = (durable: boolean) => {
  const SendReceiptReaction = Reaction.make("SendReceipt", {
    on: InvoicePaidEvent,
    events: [ReceiptSentEvent]
  })
  const PlainSendReceiptReactionHandler = ReactionHandler.make(SendReceiptReaction, ({ cause }) =>
    Effect.gen(function* () {
      const send = Effect.suspend(() => {
        if (flaky.failures > 0) {
          flaky.failures -= 1
          return Effect.fail(new InvoiceNotOpenError({ invoiceId: cause.payload.invoiceId }))
        }
        sent.push(cause.payload.invoiceId)
        return Effect.void
      })
      yield* send
      return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
    })
  )
  const SendReceiptReactionHandler = Match.value(durable).pipe(
    Match.when(true, () => PlainSendReceiptReactionHandler.pipe(Durable.make({ retry: Schedule.recurs(2) }))),
    Match.orElse(() => PlainSendReceiptReactionHandler)
  )
  return Module.make("invoice", {
    commands: [IssueInvoiceCommandHandler, PayInvoiceCommandHandler],
    projections: [InvoiceProjection, ReceiptProjection],
    reactions: [SendReceiptReactionHandler]
  })
}

const Tables = Layer.effectDiscard(
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* WillMigration
    yield* sql`CREATE TABLE invoices (id text PRIMARY KEY, total integer NOT NULL, status text NOT NULL)`
    yield* sql`CREATE TABLE receipts (invoice_id text PRIMARY KEY)`
  })
)

const makeLayer = (durable: boolean) =>
  Will.layer([makeModule(durable)]).pipe(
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
})

describe("Module.makeGraph", () => {
  it.effect("refuses a module with an event nothing projects", () =>
    Effect.gen(function* () {
      // Arrange
      const module = Module.make("invoice", { ...makeModule(false), projections: [] })
      const layer = Will.layer([module]).pipe(Layer.provide(SqliteClient.layer({ filename: ":memory:" })))
      // Act
      const exit = yield* Effect.exit(Layer.build(layer))
      // Assert
      assert.strictEqual(Exit.hasDies(exit), true)
    }).pipe(Effect.scoped)
  )

  it("declares the same call stack the log records", () => {
    // Arrange
    const graph = Module.makeGraph(makeModule(true))
    // Act
    const stacks = getDeclaredStacks({ graph }).map((lines) => getStackText({ lines }))
    // Assert
    assert.strictEqual(
      stacks[1],
      [
        "PayInvoice                       command",
        "└─ InvoicePaid                   event     projected",
        "   └─ SendReceipt                reaction  durable",
        "      └─ ReceiptSent             event     projected"
      ].join("\n")
    )
  })
})
