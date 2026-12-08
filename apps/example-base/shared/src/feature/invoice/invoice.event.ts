import * as Event from "@will/core/event"
import { Schema } from "effect"

export const InvoiceIssuedEvent = Event.make("InvoiceIssued", {
  payload: { invoiceId: Schema.String, customer: Schema.String, total: Schema.Number },
  key: (payload) => payload.invoiceId
})

export const InvoicePaidEvent = Event.make("InvoicePaid", {
  payload: { invoiceId: Schema.String, amount: Schema.Number },
  key: (payload) => payload.invoiceId
})

export const ReceiptSentEvent = Event.make("ReceiptSent", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
})

export const ReceiptFailedEvent = Event.make("ReceiptFailed", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
})
