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
import { Query } from "effect-qb"
import * as Sqlite from "effect-qb/sqlite"
import { InvoiceTable } from "./invoice.table.ts"

export const IssueInvoiceCommandHandler = CommandHandler.make(IssueInvoiceCommand, ({ payload }) =>
  Effect.gen(function* () {
    const customer = payload.customer.trim()
    if (customer === "") {
      return yield* new InvoiceCustomerMissingError({ invoiceId: payload.invoiceId })
    }
    if (!(payload.total > 0)) {
      return yield* new InvoiceTotalInvalidError({ invoiceId: payload.invoiceId, total: payload.total })
    }
    const existing = yield* Effect.orDie(
      Sqlite.Executor.make().execute(
        Query.select({ id: InvoiceTable.id }).pipe(
          Query.from(InvoiceTable),
          Query.where(Query.eq(InvoiceTable.id, payload.invoiceId))
        )
      )
    )
    if (existing.length > 0) {
      return yield* new InvoiceAlreadyExistsError({ invoiceId: payload.invoiceId })
    }
    return [InvoiceIssuedEvent.make({ invoiceId: payload.invoiceId, customer, total: payload.total })]
  })
)

export const PayInvoiceCommandHandler = CommandHandler.make(PayInvoiceCommand, ({ payload }) =>
  Effect.gen(function* () {
    const rows = yield* Effect.orDie(
      Sqlite.Executor.make().execute(
        Query.select({ total: InvoiceTable.total }).pipe(
          Query.from(InvoiceTable),
          Query.where(Query.and(Query.eq(InvoiceTable.id, payload.invoiceId), Query.eq(InvoiceTable.status, "open")))
        )
      )
    )
    const invoice = rows[0]
    if (invoice === undefined) {
      return yield* new InvoiceNotOpenError({ invoiceId: payload.invoiceId })
    }
    return [InvoicePaidEvent.make({ invoiceId: payload.invoiceId, amount: invoice.total })]
  })
)
