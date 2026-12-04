import { UiSchema } from "@effect/ui"
import { LogSchema } from "@will/core/will-schema"
import { InvoiceRowSchema } from "@will/example-base-shared/invoice-schema"
import { Schema } from "effect"

export const InvoiceBoardModelSchema = Schema.Struct({
  loaded: Schema.Boolean,
  invoices: Schema.Array(InvoiceRowSchema),
  log: LogSchema,
  customer: Schema.String,
  total: Schema.String,
  error: Schema.String
})

export const InvoiceBoardLoadedSchema = Schema.Struct({ invoices: Schema.Array(InvoiceRowSchema), log: LogSchema })

export class LoadFailed extends Schema.TaggedError<LoadFailed>()("LoadFailed", { reason: Schema.String }) {}

export const InvoiceBoardMessageSchema = UiSchema.TaggedEnum({
  Ticked: {},
  Loaded: InvoiceBoardLoadedSchema.fields,
  ChangedCustomer: { value: Schema.String },
  ChangedTotal: { value: Schema.String },
  PressedIssue: {},
  PressedPay: { id: Schema.String },
  Dispatched: {},
  Failed: { reason: Schema.String }
})

export const GetStackTextsInputSchema = Schema.Struct({ log: LogSchema, limit: Schema.Number })
