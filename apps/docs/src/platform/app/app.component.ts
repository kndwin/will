import { Html } from "@effect/ui/html"
import { InvoiceDemo } from "../../feature/introduction/invoice-demo.component.ts"
import { AppMessageSchema, AppModelSchema, AppPropsSchema } from "./app.schema.ts"
import { subscriptions } from "./app.subscription.ts"
import { update } from "./app.update.ts"
import { head, view } from "./app.view.ts"

export const AppDef = Html.component({
  name: "App",
  props: AppPropsSchema,
  model: AppModelSchema,
  message: AppMessageSchema
})

export const App = AppDef.make({
  init: ($) => ({
    route: $.props.route,
    menu: false,
    system: $.props.initialSystem,
    copied: false
  }),
  update: update(AppDef),
  subscriptions: subscriptions(AppDef),
  head: head(AppDef),
  view: view(AppDef, { InvoiceDemo })
})
