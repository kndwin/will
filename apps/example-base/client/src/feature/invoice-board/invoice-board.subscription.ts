import { Subscription } from "@effect/ui"
import { Schedule, Stream } from "effect"
import type { InvoiceBoardDef } from "./invoice-board.component.ts"
import { InvoiceBoardMessageSchema } from "./invoice-board.schema.ts"

export const subscriptions = (def: typeof InvoiceBoardDef) =>
  def.subscriptions(() => [
    Subscription.make(
      "poll",
      Stream.fromSchedule(Schedule.spaced("1 second")).pipe(Stream.map(() => InvoiceBoardMessageSchema.Ticked()))
    )
  ])
