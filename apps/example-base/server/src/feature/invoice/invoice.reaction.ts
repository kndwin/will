import * as Reaction from "@will/core/reaction"
import { InvoiceEvents, ReceiptEvents } from "./invoice.event.ts"

export const SendReceiptReaction = Reaction.make("SendReceipt", {
  on: [InvoiceEvents, "InvoicePaid"],
  events: ReceiptEvents,
  durable: true
})
