import {
  commandHandlerCode,
  moduleCode,
  projectionCode,
  reactionHandlerCode
} from "../../platform/example/example.constant.ts"
import type { CodeFileSchema } from "../../platform/ui/code-block.schema.ts"
import type { DemoStateSchema } from "./invoice-demo.schema.ts"

export const invoiceDemoCustomers = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Stark"]

export const invoiceDemoTotals = [120, 80, 240, 65, 310, 45]

export const invoiceDemoState: typeof DemoStateSchema.Type = {
  invoices: [
    { id: "inv_1", customer: "Acme", total: 120, status: "open", receipt: "none" },
    { id: "inv_2", customer: "Globex", total: 80, status: "paid", receipt: "sent" }
  ],
  stacks: [],
  seq: 1,
  mailer: true,
  touched: null,
  rev: 0
}

export const invoiceDemoLogSize = 4

export const invoiceDemoInvoiceLimit = 6

export const invoiceDemoAttempts = 4

export const invoiceDemoTick = "1300 millis"

export const invoiceDemoFiles: ReadonlyArray<typeof CodeFileSchema.Type> = [
  { name: "invoice.command-handler.ts", code: commandHandlerCode, language: "ts" },
  { name: "invoice.projection.ts", code: projectionCode, language: "ts" },
  { name: "invoice.reaction-handler.ts", code: reactionHandlerCode, language: "ts" },
  { name: "invoice.module.ts", code: moduleCode, language: "ts" }
]
