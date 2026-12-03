import * as CommandHandler from "@will/core/command-handler"
import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import { IssueInvoiceCommand, PayInvoiceCommand } from "./invoice.command.ts"
import { InvoiceNotOpen, InvoiceRejected } from "./invoice.schema.ts"

export const IssueInvoiceCommandHandler = CommandHandler.make(IssueInvoiceCommand, ({ payload, event }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const customer = payload.customer.trim()
    if (customer === "") {
      return yield* new InvoiceRejected({ reason: "An invoice needs a customer." })
    }
    if (!(payload.total > 0)) {
      return yield* new InvoiceRejected({ reason: "An invoice's total must be more than zero." })
    }
    const existing = yield* Effect.orDie(sql`SELECT id FROM invoices WHERE id = ${payload.invoiceId}`)
    if (existing.length > 0) {
      return yield* new InvoiceRejected({ reason: `${payload.invoiceId} already exists.` })
    }
    return [event("InvoiceIssued", { invoiceId: payload.invoiceId, customer, total: payload.total })]
  })
)

export const PayInvoiceCommandHandler = CommandHandler.make(PayInvoiceCommand, ({ payload, event }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const rows = yield* Effect.orDie(
      sql<{ readonly total: number }>`
        SELECT total FROM invoices WHERE id = ${payload.invoiceId} AND status = 'open'`
    )
    const invoice = rows[0]
    if (invoice === undefined) {
      return yield* new InvoiceNotOpen({ invoiceId: payload.invoiceId })
    }
    return [event("InvoicePaid", { invoiceId: payload.invoiceId, amount: invoice.total })]
  })
)
