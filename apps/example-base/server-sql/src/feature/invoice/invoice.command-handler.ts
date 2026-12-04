import * as CommandHandler from "@will/core/command-handler"
import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import { IssueInvoiceCommand, PayInvoiceCommand } from "@will/example-base-shared/invoice-command"
import { InvoiceIssuedEvent, InvoicePaidEvent } from "@will/example-base-shared/invoice-event"
import {
  InvoiceAlreadyExistsError,
  InvoiceCustomerMissingError,
  InvoiceNotOpenError,
  InvoiceTotalInvalidError
} from "@will/example-base-shared/invoice-schema"

export const IssueInvoiceCommandHandler = CommandHandler.make(IssueInvoiceCommand, ({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const customer = payload.customer.trim()
    if (customer === "") {
      return yield* new InvoiceCustomerMissingError({ invoiceId: payload.invoiceId })
    }
    if (!(payload.total > 0)) {
      return yield* new InvoiceTotalInvalidError({ invoiceId: payload.invoiceId, total: payload.total })
    }
    const existing = yield* Effect.orDie(sql`SELECT id FROM invoices WHERE id = ${payload.invoiceId}`)
    if (existing.length > 0) {
      return yield* new InvoiceAlreadyExistsError({ invoiceId: payload.invoiceId })
    }
    return [InvoiceIssuedEvent.make({ invoiceId: payload.invoiceId, customer, total: payload.total })]
  })
)

export const PayInvoiceCommandHandler = CommandHandler.make(PayInvoiceCommand, ({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const rows = yield* Effect.orDie(
      sql<{ readonly total: number }>`
        SELECT total FROM invoices WHERE id = ${payload.invoiceId} AND status = 'open'`
    )
    const invoice = rows[0]
    if (invoice === undefined) {
      return yield* new InvoiceNotOpenError({ invoiceId: payload.invoiceId })
    }
    return [InvoicePaidEvent.make({ invoiceId: payload.invoiceId, amount: invoice.total })]
  })
)
