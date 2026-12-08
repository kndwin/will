import * as Event from "@will/core/event"
import { Schema } from "effect"

export class InvoiceIssuedEvent extends Event.Service<InvoiceIssuedEvent>()("InvoiceIssued", {
  payload: { invoiceId: Schema.String, customer: Schema.String, total: Schema.Number },
  key: (payload) => payload.invoiceId
}) {}

export class InvoicePaidEvent extends Event.Service<InvoicePaidEvent>()("InvoicePaid", {
  payload: { invoiceId: Schema.String, amount: Schema.Number },
  key: (payload) => payload.invoiceId
}) {}

export class ReceiptSentEvent extends Event.Service<ReceiptSentEvent>()("ReceiptSent", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
}) {}

export class ReceiptFailedEvent extends Event.Service<ReceiptFailedEvent>()("ReceiptFailed", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
}) {}
