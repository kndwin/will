import { UiSchema } from "@effect/ui"
import { StatusSchema } from "@warp/client/collection-schema"
import { CommandRowSchema, EventRowSchema, LogSchema, ReactionRowSchema } from "@will/core/will-schema"
import { InvoiceRowSchema } from "@will/example-base-server/invoice-schema"
import { Schema } from "effect"

export const InvoiceBoardModelSchema = Schema.Struct({
  status: StatusSchema,
  invoices: Schema.Array(InvoiceRowSchema),
  log: LogSchema,
  customer: Schema.String,
  total: Schema.String,
  error: Schema.String
})

export const InvoiceBoardMessageSchema = UiSchema.TaggedEnum({
  SyncedInvoices: { status: StatusSchema, rows: Schema.Array(InvoiceRowSchema) },
  SyncedCommands: { rows: Schema.Array(CommandRowSchema) },
  SyncedEvents: { rows: Schema.Array(EventRowSchema) },
  SyncedReactions: { rows: Schema.Array(ReactionRowSchema) },
  ChangedCustomer: { value: Schema.String },
  ChangedTotal: { value: Schema.String },
  PressedIssue: {},
  PressedPay: { id: Schema.String },
  Dispatched: {},
  Failed: { reason: Schema.String }
})

export const GetStackTextsInputSchema = Schema.Struct({ log: LogSchema, limit: Schema.Number })
