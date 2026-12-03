import * as Projection from "@will/core/projection"
import { InvoiceIssuedEvent, InvoicePaidEvent, ReceiptSentEvent } from "@will/example-base-shared/invoice-event"
import { Query } from "effect-qb"
import * as QbSql from "../../platform/qb-sql/qb-sql.make.ts"
import { InvoiceTable } from "./invoice.table.ts"

export const InvoiceProjection = Projection.make([InvoiceIssuedEvent, InvoicePaidEvent], () => ({
  InvoiceIssued: ({ payload }) =>
    QbSql.makeRun(
      Query.insert(InvoiceTable, {
        id: payload.invoiceId,
        customer: payload.customer,
        total: payload.total,
        status: "open",
        receipt: "none"
      })
    ),
  InvoicePaid: ({ payload }) =>
    QbSql.makeRun(
      Query.update(InvoiceTable, { status: "paid" }).pipe(Query.where(Query.eq(InvoiceTable.id, payload.invoiceId)))
    )
}))

export const ReceiptProjection = Projection.make([ReceiptSentEvent], () => ({
  ReceiptSent: ({ payload }) =>
    QbSql.makeRun(
      Query.update(InvoiceTable, { receipt: "sent" }).pipe(Query.where(Query.eq(InvoiceTable.id, payload.invoiceId)))
    )
}))
