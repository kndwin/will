import {
  InvoiceIssuedEvent,
  InvoicePaidEvent,
  ReceiptFailedEvent,
  ReceiptSentEvent
} from "@will/example-base-shared/invoice-event"
import {
  insertInvoice,
  markInvoicePaid,
  markReceiptFailed,
  markReceiptSent
} from "../../platform/query/query.generated.ts"
import * as ReyloSql from "../../platform/reylo-sql/reylo-sql.make.ts"

export const InvoiceIssuedEventHandler = InvoiceIssuedEvent.toLayer(({ payload }) =>
  ReyloSql.makeRun(insertInvoice, payload)
)

export const InvoicePaidEventHandler = InvoicePaidEvent.toLayer(({ payload }) =>
  ReyloSql.makeRun(markInvoicePaid, { invoiceId: payload.invoiceId })
)

export const ReceiptSentEventHandler = ReceiptSentEvent.toLayer(({ payload }) =>
  ReyloSql.makeRun(markReceiptSent, payload)
)

export const ReceiptFailedEventHandler = ReceiptFailedEvent.toLayer(({ payload }) =>
  ReyloSql.makeRun(markReceiptFailed, payload)
)
