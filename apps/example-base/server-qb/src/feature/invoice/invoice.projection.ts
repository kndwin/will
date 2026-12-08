import * as Projection from "@will/core/projection"
import {
  InvoiceIssuedEvent,
  InvoicePaidEvent,
  ReceiptFailedEvent,
  ReceiptSentEvent
} from "@will/example-base-shared/invoice-event"
import { Query } from "effect-qb"
import * as Sqlite from "effect-qb/sqlite"
import { InvoiceTable } from "./invoice.table.ts"

export const InvoiceProjection = Projection.make([InvoiceIssuedEvent, InvoicePaidEvent], () => ({
  InvoiceIssued: ({ payload }) =>
    Sqlite.Executor.make().execute(
      Query.insert(InvoiceTable, {
        id: payload.invoiceId,
        customer: payload.customer,
        total: payload.total,
        status: "open",
        receipt: "none"
      })
    ),
  InvoicePaid: ({ payload }) =>
    Sqlite.Executor.make().execute(
      Query.update(InvoiceTable, { status: "paid" }).pipe(Query.where(Query.eq(InvoiceTable.id, payload.invoiceId)))
    )
}))

export const ReceiptProjection = Projection.make([ReceiptSentEvent, ReceiptFailedEvent], () => ({
  ReceiptSent: ({ payload }) =>
    Sqlite.Executor.make().execute(
      Query.update(InvoiceTable, { receipt: "sent" }).pipe(Query.where(Query.eq(InvoiceTable.id, payload.invoiceId)))
    ),
  ReceiptFailed: ({ payload }) =>
    Sqlite.Executor.make().execute(
      Query.update(InvoiceTable, { receipt: "failed" }).pipe(Query.where(Query.eq(InvoiceTable.id, payload.invoiceId)))
    )
}))
