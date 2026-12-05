import * as Projection from "@will/core/projection"
import { InvoiceIssuedEvent, InvoicePaidEvent, ReceiptSentEvent } from "@will/example-base-shared/invoice-event"
import { insertInvoice, markInvoicePaid, markReceiptSent } from "../../platform/query/query.generated.ts"
import * as ReyloSql from "../../platform/reylo-sql/reylo-sql.make.ts"

export const InvoiceProjection = Projection.make([InvoiceIssuedEvent, InvoicePaidEvent], () => ({
  InvoiceIssued: ({ payload }) => ReyloSql.makeRun(insertInvoice, payload),
  InvoicePaid: ({ payload }) => ReyloSql.makeRun(markInvoicePaid, { invoiceId: payload.invoiceId })
}))

export const ReceiptProjection = Projection.make([ReceiptSentEvent], () => ({
  ReceiptSent: ({ payload }) => ReyloSql.makeRun(markReceiptSent, payload)
}))
