import { Schema } from "effect"

export const InvoiceRowSchema = Schema.Struct({
  id: Schema.String,
  customer: Schema.String,
  total: Schema.Number,
  status: Schema.Literals(["open", "paid"]),
  receipt: Schema.Literals(["none", "sent", "failed"])
})

export const IssueInvoicePayloadSchema = Schema.Struct({
  invoiceId: Schema.String,
  customer: Schema.String,
  total: Schema.Number
})

export class InvoiceCustomerMissingError extends Schema.TaggedError<InvoiceCustomerMissingError>()(
  "InvoiceCustomerMissingError",
  { invoiceId: Schema.String }
) {}

export class InvoiceTotalInvalidError extends Schema.TaggedError<InvoiceTotalInvalidError>()(
  "InvoiceTotalInvalidError",
  { invoiceId: Schema.String, total: Schema.Number }
) {}

export class InvoiceAlreadyExistsError extends Schema.TaggedError<InvoiceAlreadyExistsError>()(
  "InvoiceAlreadyExistsError",
  { invoiceId: Schema.String }
) {}

export class InvoiceNotOpenError extends Schema.TaggedError<InvoiceNotOpenError>()("InvoiceNotOpenError", {
  invoiceId: Schema.String
}) {}

export const IssueInvoiceErrorSchema = Schema.Union([
  InvoiceCustomerMissingError,
  InvoiceTotalInvalidError,
  InvoiceAlreadyExistsError
])
