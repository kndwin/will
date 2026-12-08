import { Subscription } from "@effect/ui"
import { Stream } from "effect"
import type { InvoiceDemoDef } from "./invoice-demo.component.ts"
import { invoiceDemoTick } from "./invoice-demo.constant.ts"
import { InvoiceDemoMessageSchema } from "./invoice-demo.schema.ts"

const ticks = Stream.tick(invoiceDemoTick).pipe(
  Stream.drop(1),
  Stream.map(() => InvoiceDemoMessageSchema.Ticked())
)

export const subscriptions = (def: typeof InvoiceDemoDef) =>
  def.subscriptions(() => [Subscription.make("invoice-demo-tick", ticks)])
