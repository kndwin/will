import { UiSchema } from "@effect/ui"
import { StatusSchema } from "@warp/client/collection-schema"
import { InvoiceRowSchema } from "@will/example-base-shared/invoice-schema"
import { Schema } from "effect"

export const InvoiceBoardModelSchema = Schema.Struct({
  status: StatusSchema,
  invoices: Schema.Array(InvoiceRowSchema),
  customer: Schema.String,
  total: Schema.String,
  error: Schema.String
})

export const InvoiceBoardMessageSchema = UiSchema.TaggedEnum({
  SyncedInvoices: { status: StatusSchema, rows: Schema.Array(InvoiceRowSchema) },
  ChangedCustomer: { value: Schema.String },
  ChangedTotal: { value: Schema.String },
  PressedIssue: {},
  PressedPay: { id: Schema.String },
  Dispatched: {},
  Failed: { reason: Schema.String }
})
