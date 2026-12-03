import { Schema } from "effect"
import { EventGroup } from "effect/eventlog"

export const InvoiceEvents = EventGroup.empty
  .add({
    tag: "InvoiceIssued",
    primaryKey: (payload) => payload.invoiceId,
    payload: Schema.Struct({ invoiceId: Schema.String, customer: Schema.String, total: Schema.Number })
  })
  .add({
    tag: "InvoicePaid",
    primaryKey: (payload) => payload.invoiceId,
    payload: Schema.Struct({ invoiceId: Schema.String, amount: Schema.Number })
  })

export const ReceiptEvents = EventGroup.empty.add({
  tag: "ReceiptSent",
  primaryKey: (payload) => payload.invoiceId,
  payload: Schema.Struct({ invoiceId: Schema.String })
})
