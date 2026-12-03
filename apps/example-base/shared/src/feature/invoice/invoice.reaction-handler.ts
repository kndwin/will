import * as ReactionHandler from "@will/core/reaction-handler"
import { Effect } from "effect"
import { Activity } from "effect/workflow"
import { ReceiptSentEvent } from "./invoice.event.ts"
import { SendReceiptReaction } from "./invoice.reaction.ts"

export const SendReceiptReactionHandler = ReactionHandler.make(SendReceiptReaction, ({ cause }) =>
  Effect.gen(function* () {
    yield* Activity.make({
      name: "send-receipt-email",
      execute: Effect.andThen(
        Effect.sleep("2 seconds"),
        Effect.logInfo(`Receipt for ${cause.payload.invoiceId} sent: ${cause.payload.amount}`)
      )
    })
    return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
  })
)
