import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { Effect, Layer, Schedule, Schema } from "effect"
import { SqlClient } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import { WillMigration } from "../registry/table/effect-sql-sqlite/will.migration.ts"
import * as Command from "../src/feature/command/command.make.ts"
import * as Reaction from "../src/feature/reaction/reaction.make.ts"
import * as Event from "../src/platform/event/event.make.ts"
import { Scenario } from "../src/platform/scenario/scenario.service.ts"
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

const Tables = Layer.effectDiscard(
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* WillMigration
    yield* sql`CREATE TABLE invoices (id text PRIMARY KEY, total integer NOT NULL, status text NOT NULL)`
  })
)

const makeWorld = (mailer: "up" | "down") =>
  Scenario.layer.pipe(
    Layer.provideMerge(
      Will.layer({ commands: [IssueInvoiceCommand, PayInvoiceCommand], reactions: [SendReceiptReaction] }).pipe(
        Layer.provide([
          IssueInvoiceCommand.toLayer(({ payload }) => Effect.succeed([InvoiceIssuedEvent.make(payload)])),
          PayInvoiceCommand.toLayer(({ payload }) =>
            Effect.gen(function* () {
              const sql = yield* SqlClient.SqlClient
              const rows = yield* Effect.orDie(
                sql<{ total: number }>`SELECT total FROM invoices WHERE id = ${payload.invoiceId} AND status = 'open'`
              )
              if (rows[0] === undefined) {
                return yield* new InvoiceNotOpenError({ invoiceId: payload.invoiceId })
              }
              return [InvoicePaidEvent.make({ invoiceId: payload.invoiceId, amount: rows[0].total })]
            })
          ),
          SendReceiptReaction.toLayer(({ cause }) =>
            Effect.gen(function* () {
              if (mailer === "down") {
                return yield* new InvoiceNotOpenError({ invoiceId: cause.payload.invoiceId })
              }
              return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
            })
          ).pipe(SendReceiptReaction.durable({ retry: Schedule.spaced("1 hour") })),
          InvoiceIssuedEvent.toLayer(({ payload }) =>
            Effect.flatMap(
              SqlClient.SqlClient,
              (sql) =>
                sql`INSERT INTO invoices (id, total, status) VALUES (${payload.invoiceId}, ${payload.total}, 'open')`
            )
          ),
          InvoicePaidEvent.toLayer(({ payload }) =>
            Effect.flatMap(
              SqlClient.SqlClient,
              (sql) => sql`UPDATE invoices SET status = 'paid' WHERE id = ${payload.invoiceId}`
            )
          ),
          ReceiptSentEvent.toLayer(() => Effect.void),
          Will.durableRetry(Schedule.recurs(1))
        ])
      )
    ),
    Layer.provideMerge(Tables),
    Layer.provideMerge(SqliteClient.layer({ filename: ":memory:" })),
    Layer.provide(WorkflowEngine.layerMemory)
  )

describe("Scenario", () => {
  it.live("splits what a command wrote from what its reactions wrote, and checks payloads by the fields named", () =>
    Effect.gen(function* () {
      // Arrange
      yield* Scenario.given(InvoiceIssuedEvent.make({ invoiceId: "inv_1", total: 120 }))
      // Act
      const result = yield* Scenario.when(PayInvoiceCommand, { invoiceId: "inv_1" })
      const invoices = yield* Scenario.rows("invoices")
      // Assert
      Scenario.assertWrote(result, [Scenario.like(InvoicePaidEvent, { amount: 120 })])
      Scenario.assertReacted(result, [Scenario.like(ReceiptSentEvent, { invoiceId: "inv_1" })], { only: true })
      Scenario.assertRows(invoices, [{ id: "inv_1", status: "paid" }])
    }).pipe(Effect.provide(makeWorld("up")))
  )

  it.live("names a reaction that failed, and fails a check that expected none", () =>
    Effect.gen(function* () {
      // Arrange
      yield* Scenario.run(IssueInvoiceCommand, { invoiceId: "inv_2", total: 40 })
      // Act
      const result = yield* Scenario.when(PayInvoiceCommand, { invoiceId: "inv_2" })
      const unexpected = yield* Effect.flip(
        Effect.try({ try: () => Scenario.assertReacted(result, []), catch: (error) => error })
      )
      // Assert
      Scenario.assertReacted(result, [], { failed: [SendReceiptReaction] })
      assert.include(String(unexpected), "the reactions that failed")
    }).pipe(Effect.provide(makeWorld("down")))
  )

  it.live("fails a check whose event the command did not write, saying which events it did", () =>
    Effect.gen(function* () {
      // Arrange
      yield* Scenario.given(InvoiceIssuedEvent.make({ invoiceId: "inv_3", total: 10 }))
      // Act
      const result = yield* Scenario.when(PayInvoiceCommand, { invoiceId: "inv_3" })
      const wrong = yield* Effect.flip(
        Effect.try({
          try: () => Scenario.assertWrote(result, [Scenario.like(InvoicePaidEvent, { amount: 99 })]),
          catch: (error) => error
        })
      )
      // Assert
      assert.include(String(wrong), "the events the command wrote")
    }).pipe(Effect.provide(makeWorld("up")))
  )

  it.live("gives a rejected command's error as the command declares it", () =>
    Effect.gen(function* () {
      // Arrange
      const missing = { invoiceId: "missing" }
      // Act
      const error = yield* Effect.flip(Scenario.when(PayInvoiceCommand, missing))
      // Assert
      assert.strictEqual(error._tag, "InvoiceNotOpenError")
    }).pipe(Effect.provide(makeWorld("up")))
  )
})
