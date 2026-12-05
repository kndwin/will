import * as CommandHandler from "@will/core/command-handler"
import { IssueInvoiceCommand, PayInvoiceCommand } from "@will/example-base-shared/invoice-command"
import { InvoiceIssuedEvent, InvoicePaidEvent } from "@will/example-base-shared/invoice-event"
import {
  InvoiceAlreadyExistsError,
  InvoiceCustomerMissingError,
  InvoiceNotOpenError,
  InvoiceTotalInvalidError
} from "@will/example-base-shared/invoice-schema"
import { Effect } from "effect"
import { invoiceById, openInvoice } from "../../platform/query/query.generated.ts"
import * as ReyloSql from "../../platform/reylo-sql/reylo-sql.make.ts"

export const IssueInvoiceCommandHandler = CommandHandler.make(IssueInvoiceCommand, ({ payload }) =>
  Effect.gen(function* () {
    const customer = payload.customer.trim()
    if (customer === "") {
      return yield* new InvoiceCustomerMissingError({ invoiceId: payload.invoiceId })
    }
    if (!(payload.total > 0)) {
      return yield* new InvoiceTotalInvalidError({ invoiceId: payload.invoiceId, total: payload.total })
    }
    const existing = yield* Effect.orDie(ReyloSql.makeRun(invoiceById, { invoiceId: payload.invoiceId }))
    if (existing !== null) {
      return yield* new InvoiceAlreadyExistsError({ invoiceId: payload.invoiceId })
    }
    return [InvoiceIssuedEvent.make({ invoiceId: payload.invoiceId, customer, total: payload.total })]
  })
)

export const PayInvoiceCommandHandler = CommandHandler.make(PayInvoiceCommand, ({ payload }) =>
  Effect.gen(function* () {
    const invoice = yield* Effect.orDie(ReyloSql.makeRun(openInvoice, { invoiceId: payload.invoiceId }))
    if (invoice === null) {
      return yield* new InvoiceNotOpenError({ invoiceId: payload.invoiceId })
    }
    return [InvoicePaidEvent.make({ invoiceId: payload.invoiceId, amount: invoice.total })]
  })
)
