import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { getDeclaredStacks, getGraphIssues, getStackText } from "@will/core/call-stack"
import * as Module from "@will/core/module"
import { Will } from "@will/core/will"
import { Effect, Layer } from "effect"
import { IssueInvoiceCommand, PayInvoiceCommand } from "@will/example-base-shared/invoice-command"
import { InvoicesQuery } from "../src/feature/invoice/invoice.query.ts"
import { InvoiceModule } from "../src/feature/invoice/invoice.module.ts"
import * as Migration from "../src/platform/migration/migration.make.ts"
import * as Server from "../src/platform/server/server.make.ts"

const TestLayer = Server.makeWill().pipe(
  Layer.provideMerge(Layer.effectDiscard(Migration.make())),
  Layer.provideMerge(SqliteClient.layer({ filename: ":memory:" }))
)

describe("the invoice module", () => {
  it("declares a call stack with nothing dangling", () => {
    // Arrange
    const graph = Module.makeGraph(InvoiceModule)
    // Act
    const issues = getGraphIssues({ graph })
    const pay = getStackText({ lines: getDeclaredStacks({ graph })[1]! })
    // Assert
    assert.deepStrictEqual(issues, [])
    assert.include(pay, "SendReceipt                reaction  durable")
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

  it.effect("says precisely why it refuses to issue an invoice", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_3", customer: "Acme", total: 10 })
      // Act
      const nobody = yield* Effect.flip(
        will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_4", customer: " ", total: 10 })
      )
      const free = yield* Effect.flip(
        will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_4", customer: "Acme", total: 0 })
      )
      const twice = yield* Effect.flip(
        will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_3", customer: "Acme", total: 10 })
      )
      // Assert
      assert.deepStrictEqual(
        [nobody._tag, free._tag, twice._tag],
        ["InvoiceCustomerMissingError", "InvoiceTotalInvalidError", "InvoiceAlreadyExistsError"]
      )
    }).pipe(Effect.provide(TestLayer))
  )
})
