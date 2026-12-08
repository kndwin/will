import { Html } from "@effect/ui/html"
import { invoiceDemoState } from "./invoice-demo.constant.ts"
import { InvoiceDemoMessageSchema, InvoiceDemoModelSchema, InvoiceDemoPropsSchema } from "./invoice-demo.schema.ts"
import { subscriptions } from "./invoice-demo.subscription.ts"
import { update } from "./invoice-demo.update.ts"
import { view } from "./invoice-demo.view.ts"

export const InvoiceDemoDef = Html.component({
  name: "InvoiceDemo",
  props: InvoiceDemoPropsSchema,
  model: InvoiceDemoModelSchema,
  message: InvoiceDemoMessageSchema
})

export const InvoiceDemo = InvoiceDemoDef.make({
  init: () => ({ ...invoiceDemoState, playing: true, step: 0 }),
  update: update(InvoiceDemoDef),
  subscriptions: subscriptions(InvoiceDemoDef),
  view: view(InvoiceDemoDef)
})
