import * as Reaction from "@will/core/reaction"
import { InvoicePaidEvent, ReceiptSentEvent } from "./invoice.event.ts"

export const SendReceiptReaction = Reaction.make("SendReceipt", {
  on: InvoicePaidEvent,
  events: [ReceiptSentEvent],
  durable: true
})
