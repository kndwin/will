import { UiSchema } from "@effect/ui"
import { LogSchema } from "@will/core/will-schema"
import { InvoiceRowSchema } from "@will/example-base-server/invoice-schema"
import { Schema } from "effect"

export const InvoiceBoardModelSchema = Schema.Struct({
  loaded: Schema.Boolean,
  invoices: Schema.Array(InvoiceRowSchema),
  log: LogSchema,
  customer: Schema.String,
  total: Schema.String,
  error: Schema.String
})

export const InvoiceBoardMessageSchema = UiSchema.TaggedEnum({
  Ticked: {},
  Loaded: { invoices: Schema.Array(InvoiceRowSchema), log: LogSchema },
  ChangedCustomer: { value: Schema.String },
  ChangedTotal: { value: Schema.String },
  PressedIssue: {},
  PressedPay: { id: Schema.String },
  Dispatched: {},
  Failed: { reason: Schema.String }
})

export const GetStackTextsInputSchema = Schema.Struct({ log: LogSchema, limit: Schema.Number })
