import * as Durable from "@will/core/durable"
import * as ReactionHandler from "@will/core/reaction-handler"
import { Effect, Schedule } from "effect"
import { ReceiptSentEvent } from "./invoice.event.ts"
import { SendReceiptReaction } from "./invoice.reaction.ts"

export const SendReceiptReactionHandler = ReactionHandler.make(SendReceiptReaction, ({ cause }) =>
  Effect.gen(function* () {
    yield* Effect.sleep("2 seconds")
    yield* Effect.logInfo(`Receipt for ${cause.payload.invoiceId} sent: ${cause.payload.amount}`)
    return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
  })
).pipe(Durable.make({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }))
