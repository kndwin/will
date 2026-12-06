import * as Module from "@will/core/module"
import { IssueInvoiceCommand, PayInvoiceCommand } from "@will/example-base-shared/invoice-command"
import { SendReceiptReaction } from "@will/example-base-shared/invoice-reaction"
import { InvoiceProjection, ReceiptProjection } from "./invoice.projection.ts"

export const InvoiceModule = Module.make("invoice", {
  commands: [IssueInvoiceCommand, PayInvoiceCommand],
  projections: [InvoiceProjection, ReceiptProjection],
  reactions: [SendReceiptReaction]
})
