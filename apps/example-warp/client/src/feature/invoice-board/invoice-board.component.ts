import { Html } from "@effect/ui/html"
import { InvoiceBoardMessageSchema, InvoiceBoardModelSchema } from "./invoice-board.schema.ts"
import { subscriptions } from "./invoice-board.subscription.ts"
import { update } from "./invoice-board.update.ts"
import { view } from "./invoice-board.view.ts"

export const InvoiceBoardDef = Html.component({
  name: "InvoiceBoard",
  model: InvoiceBoardModelSchema,
  message: InvoiceBoardMessageSchema
})

export const InvoiceBoard = InvoiceBoardDef.make({
  init: () => ({
    status: "loading",
    invoices: [],
    log: { commands: [], events: [], reactions: [] },
    customer: "",
    total: "",
    error: ""
  }),
  update: update(InvoiceBoardDef),
  view: view(InvoiceBoardDef),
  subscriptions: subscriptions(InvoiceBoardDef)
})
