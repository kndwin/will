import * as Projection from "@will/core/projection"
import {
  InvoiceIssuedEvent,
  InvoicePaidEvent,
  ReceiptFailedEvent,
  ReceiptSentEvent
} from "@will/example-base-shared/invoice-event"

export const InvoiceProjection = Projection.make([InvoiceIssuedEvent, InvoicePaidEvent], (sql) => ({
  InvoiceIssued: ({ payload }) => sql`
    INSERT INTO invoices (id, customer, total, status, receipt)
    VALUES (${payload.invoiceId}, ${payload.customer}, ${payload.total}, 'open', 'none')`,
  InvoicePaid: ({ payload }) => sql`UPDATE invoices SET status = 'paid' WHERE id = ${payload.invoiceId}`
}))

export const ReceiptProjection = Projection.make([ReceiptSentEvent, ReceiptFailedEvent], (sql) => ({
  ReceiptSent: ({ payload }) => sql`UPDATE invoices SET receipt = 'sent' WHERE id = ${payload.invoiceId}`,
  ReceiptFailed: ({ payload }) => sql`UPDATE invoices SET receipt = 'failed' WHERE id = ${payload.invoiceId}`
}))
