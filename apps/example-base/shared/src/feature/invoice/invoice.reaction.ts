import * as Reaction from "@will/core/reaction"
import { InvoicePaidEvent, ReceiptSentEvent } from "./invoice.event.ts"

export class SendReceiptReaction extends Reaction.Service<SendReceiptReaction>()("SendReceipt", {
  on: InvoicePaidEvent,
  events: [ReceiptSentEvent]
}) {}
