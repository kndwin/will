import * as Module from "@will/core/module"
import { IssueInvoiceCommandHandler, PayInvoiceCommandHandler } from "./invoice.command-handler.ts"
import { InvoiceProjection, ReceiptProjection } from "./invoice.projection.ts"
import { SendReceiptReactionHandler } from "@will/example-base-shared/invoice-reaction-handler"

export const InvoiceModule = Module.make("invoice", {
  commands: [IssueInvoiceCommandHandler, PayInvoiceCommandHandler],
  projections: [InvoiceProjection, ReceiptProjection],
  reactions: [SendReceiptReactionHandler]
})
