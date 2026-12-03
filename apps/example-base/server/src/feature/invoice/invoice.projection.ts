import * as Projection from "@will/core/projection"
import { InvoiceEvents, ReceiptEvents } from "./invoice.event.ts"

export const InvoiceProjection = Projection.make(InvoiceEvents, (sql) => ({
  InvoiceIssued: ({ payload }) => sql`
    INSERT INTO invoices (id, customer, total, status, receipt)
    VALUES (${payload.invoiceId}, ${payload.customer}, ${payload.total}, 'open', 'none')`,
  InvoicePaid: ({ payload }) => sql`UPDATE invoices SET status = 'paid' WHERE id = ${payload.invoiceId}`
}))

export const ReceiptProjection = Projection.make(ReceiptEvents, (sql) => ({
  ReceiptSent: ({ payload }) => sql`UPDATE invoices SET receipt = 'sent' WHERE id = ${payload.invoiceId}`
}))
