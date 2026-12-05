import * as Command from "@will/core/command"
import { Schema } from "effect"
import { InvoiceIssuedEvent, InvoicePaidEvent } from "./invoice.event.ts"
import { InvoiceNotOpenError, IssueInvoiceErrorSchema, IssueInvoicePayloadSchema } from "./invoice.schema.ts"

export const IssueInvoiceCommand = Command.make("IssueInvoice", {
  payload: IssueInvoicePayloadSchema.fields,
  events: [InvoiceIssuedEvent],
  error: IssueInvoiceErrorSchema
})

export const PayInvoiceCommand = Command.make("PayInvoice", {
  payload: { invoiceId: Schema.String },
  events: [InvoicePaidEvent],
  error: InvoiceNotOpenError
})
