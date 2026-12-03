import { Schema } from "effect"

export const InvoiceRowSchema = Schema.Struct({
  id: Schema.String,
  customer: Schema.String,
  total: Schema.Number,
  status: Schema.Literals(["open", "paid"]),
  receipt: Schema.Literals(["none", "sent"])
})

export const IssueInvoicePayloadSchema = Schema.Struct({
  invoiceId: Schema.String,
  customer: Schema.String,
  total: Schema.Number
})

export class InvoiceRejected extends Schema.TaggedError<InvoiceRejected>()("InvoiceRejected", {
  reason: Schema.String
}) {}

export class InvoiceNotOpen extends Schema.TaggedError<InvoiceNotOpen>()("InvoiceNotOpen", {
  invoiceId: Schema.String
}) {}
