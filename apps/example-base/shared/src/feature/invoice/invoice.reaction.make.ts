import * as Reaction from "@will/core/reaction"
import { InvoicePaidEvent, ReceiptFailedEvent, ReceiptSentEvent } from "./invoice.event.make.ts"

export class SendReceiptReaction extends Reaction.Service<SendReceiptReaction>()("SendReceipt", {
  on: InvoicePaidEvent,
  events: [ReceiptSentEvent, ReceiptFailedEvent]
}) {}
