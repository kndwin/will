import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { getDeclaredStacks, getGraphIssues, getStackText } from "@will/core/call-stack"
import { Will } from "@will/core/will"
import { Effect, Layer, Random } from "effect"
import { IssueInvoiceCommand, PayInvoiceCommand } from "@will/example-base-shared/invoice-command"
import { SendReceiptReaction } from "@will/example-base-shared/invoice-reaction"
import { InvoicesQuery } from "../src/feature/invoice/invoice.query.ts"
import * as Migration from "../src/platform/migration/migration.make.ts"
import * as Server from "../src/platform/server/server.make.ts"

const makeLayer = (roll: number) =>
  Server.makeWill().pipe(
    Layer.provide(Layer.succeed(Random.Random, { nextDoubleUnsafe: () => roll, nextIntUnsafe: () => 0 })),
    Layer.provideMerge(Layer.effectDiscard(Migration.make())),
    Layer.provideMerge(SqliteClient.layer({ filename: ":memory:" }))
  )

const TestLayer = makeLayer(0.9)

describe("the invoice module on effect-qb", () => {
  it("declares a call stack with nothing dangling", () => {
    // Arrange
    const graph = Will.makeGraph({
      commands: [IssueInvoiceCommand, PayInvoiceCommand],
      reactions: [SendReceiptReaction]
    })
    // Act
    const issues = getGraphIssues({ graph })
    const pay = getStackText({ lines: getDeclaredStacks({ graph })[1]! })
    // Assert
    assert.deepStrictEqual(issues, [])
    assert.include(pay, "SendReceipt                reaction")
  })

  it.live("pays an invoice at once, and sends its receipt afterwards", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_1", customer: "Acme", total: 1200 })
      // Act
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_1" })
      const before = yield* InvoicesQuery
      yield* will.idle
      const after = yield* InvoicesQuery
      // Assert
      assert.deepStrictEqual(before, [{ id: "inv_1", customer: "Acme", total: 1200, status: "paid", receipt: "none" }])
      assert.deepStrictEqual(after, [{ id: "inv_1", customer: "Acme", total: 1200, status: "paid", receipt: "sent" }])
    }).pipe(Effect.provide(TestLayer))
  )

  it.effect("refuses to pay an invoice twice", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_2", customer: "Acme", total: 10 })
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_2" })
      // Act
      const error = yield* Effect.flip(will.dispatch(PayInvoiceCommand, { invoiceId: "inv_2" }))
      // Assert
      assert.strictEqual(error._tag, "InvoiceNotOpenError")
    }).pipe(Effect.provide(TestLayer))
  )
})
