import {
  commandHandlerCode,
  eventHandlerCode,
  reactionCode,
  reactionHandlerCode,
  runCode
} from "../../platform/example/example.constant.ts"
import type { CodeFileSchema } from "../../platform/ui/code-block.schema.ts"
import type { DemoStateSchema } from "./invoice-demo.schema.ts"

export const invoiceDemoCustomers = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Stark"]

export const invoiceDemoTotals = [120, 80, 240, 65, 310, 45]

export const invoiceDemoState: typeof DemoStateSchema.Type = {
  invoices: [
    { id: "inv_1", customer: "Acme", total: 120, status: "open", receipt: "none" },
    { id: "inv_2", customer: "Globex", total: 80, status: "closed", receipt: "sent" }
  ],
  stacks: [],
  seq: 1,
  mailer: "delivers",
  touched: null,
  rev: 0,
  tick: 0
}

export const invoiceDemoLogSize = 3

export const invoiceDemoInvoiceLimit = 6

export const invoiceDemoAttempts = 4

export const invoiceDemoSpan = 8

export const invoiceDemoTickSeconds = 1.3

export const invoiceDemoWindow = 12

export const invoiceDemoTick = "1300 millis"

export const invoiceDemoFiles: ReadonlyArray<typeof CodeFileSchema.Type> = [
  { name: "invoice.reaction.make.ts", code: reactionCode, language: "ts" },
  { name: "invoice.reaction.layer.live.ts", code: reactionHandlerCode, language: "ts" },
  { name: "invoice.command.layer.live.ts", code: commandHandlerCode, language: "ts" },
  { name: "invoice.event.layer.live.ts", code: eventHandlerCode, language: "ts" },
  { name: "main.ts", code: runCode, language: "ts" }
]
