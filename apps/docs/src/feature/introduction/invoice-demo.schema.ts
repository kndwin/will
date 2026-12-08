import { UiSchema } from "@effect/ui"
import { Schema } from "effect"

export const InvoiceSchema = Schema.Struct({
  id: Schema.String,
  customer: Schema.String,
  total: Schema.Number,
  status: Schema.Literals(["open", "paid", "closed", "flagged"]),
  receipt: Schema.Literals(["none", "sent", "failed"])
})

export const ReactionStatusSchema = Schema.Literals(["pending", "running", "done", "failed"])

export const ReactionSchema = Schema.Struct({
  status: ReactionStatusSchema,
  attempt: Schema.Number,
  outcome: Schema.NullOr(Schema.Literals(["sent", "failed"]))
})

export const MailerSchema = Schema.Literals(["delivers", "bounces", "down"])

export const CommandTagSchema = Schema.Literals(["IssueInvoice", "PayInvoice"])

export const CallStackSchema = Schema.Struct({
  seq: Schema.Number,
  command: CommandTagSchema,
  invoiceId: Schema.String,
  rejected: Schema.Boolean,
  reaction: Schema.NullOr(ReactionSchema),
  follow: Schema.NullOr(ReactionStatusSchema),
  at: Schema.Number,
  receiptFrom: Schema.NullOr(Schema.Number),
  receiptTo: Schema.NullOr(Schema.Number),
  followFrom: Schema.NullOr(Schema.Number),
  followTo: Schema.NullOr(Schema.Number)
})

export const DemoStateSchema = Schema.Struct({
  invoices: Schema.Array(InvoiceSchema),
  stacks: Schema.Array(CallStackSchema),
  seq: Schema.Number,
  mailer: MailerSchema,
  touched: Schema.NullOr(Schema.String),
  rev: Schema.Number,
  tick: Schema.Number
})

export const DemoCommandSchema = Schema.Struct({ tag: CommandTagSchema, invoiceId: Schema.String })

export const InvoiceDemoPropsSchema = Schema.Struct({})

export const InvoiceDemoModelSchema = Schema.Struct({
  ...DemoStateSchema.fields,
  playing: Schema.Boolean,
  step: Schema.Number
})

export const InvoiceDemoMessageSchema = UiSchema.TaggedEnum({
  PressedIssue: {},
  PressedPay: { invoiceId: Schema.String },
  PressedMailer: { mailer: MailerSchema },
  PressedPlay: {},
  Ticked: {}
})

export const GetDispatchedStateInputSchema = Schema.Struct({ state: DemoStateSchema, command: DemoCommandSchema })

export const GetAdvancedStateInputSchema = Schema.Struct({ state: DemoStateSchema })

export const GetScriptedCommandInputSchema = Schema.Struct({ state: DemoStateSchema, step: Schema.Number })

export const GetTickedStateInputSchema = Schema.Struct({
  state: DemoStateSchema,
  playing: Schema.Boolean,
  step: Schema.Number
})
