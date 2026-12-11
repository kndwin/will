import * as Command from "@will/core/command"
import { Schema } from "effect"
import { InvoiceIssuedEvent, InvoicePaidEvent } from "./invoice.event.make.ts"
import { InvoiceNotOpenError, IssueInvoiceErrorSchema, IssueInvoicePayloadSchema } from "./invoice.schema.ts"

export class IssueInvoiceCommand extends Command.Service<IssueInvoiceCommand>()("IssueInvoice", {
  payload: IssueInvoicePayloadSchema.fields,
  events: [InvoiceIssuedEvent],
  error: IssueInvoiceErrorSchema
}) {}

export class PayInvoiceCommand extends Command.Service<PayInvoiceCommand>()("PayInvoice", {
  payload: { invoiceId: Schema.String },
  events: [InvoicePaidEvent],
  error: InvoiceNotOpenError
}) {}
