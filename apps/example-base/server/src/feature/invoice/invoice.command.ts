import * as Command from "@will/core/command"
import { Schema } from "effect"
import { InvoiceIssuedEvent, InvoicePaidEvent } from "./invoice.event.ts"
import { InvoiceNotOpen, InvoiceRejected, IssueInvoicePayloadSchema } from "./invoice.schema.ts"

export const IssueInvoiceCommand = Command.make("IssueInvoice", {
  payload: IssueInvoicePayloadSchema.fields,
  events: [InvoiceIssuedEvent],
  error: InvoiceRejected
})

export const PayInvoiceCommand = Command.make("PayInvoice", {
  payload: { invoiceId: Schema.String },
  events: [InvoicePaidEvent],
  error: InvoiceNotOpen
})
