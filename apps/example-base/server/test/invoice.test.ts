import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { getDeclaredStacks, getGraphIssues, getStackText } from "@will/core/call-stack"
import * as Module from "@will/core/module"
import { Will } from "@will/core/will"
import { Effect, Layer } from "effect"
import { SqlClient } from "effect/sql"
import { IssueInvoiceCommand, PayInvoiceCommand } from "../src/feature/invoice/invoice.command.ts"
import { InvoiceModule } from "../src/feature/invoice/invoice.module.ts"
import * as Server from "../src/platform/server/server.make.ts"

const TestLayer = Server.makeWill().pipe(
  Layer.provideMerge(Layer.effectDiscard(Server.makeMigration())),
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
      const sql = yield* SqlClient.SqlClient
      yield* will.dispatch(IssueInvoiceCommand, { invoiceId: "inv_1", customer: "Acme", total: 1200 })
      // Act
      yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_1" })
      const before = yield* sql`SELECT status, receipt FROM invoices`
      yield* will.idle
      const after = yield* sql`SELECT status, receipt FROM invoices`
      // Assert
      assert.deepStrictEqual(before, [{ status: "paid", receipt: "none" }])
      assert.deepStrictEqual(after, [{ status: "paid", receipt: "sent" }])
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
      assert.strictEqual(error._tag, "InvoiceNotOpen")
    }).pipe(Effect.provide(TestLayer))
  )
})
