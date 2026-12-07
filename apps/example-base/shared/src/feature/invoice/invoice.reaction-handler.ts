import { Effect, Schedule } from "effect"
import { ReceiptSentEvent } from "./invoice.event.ts"
import { SendReceiptReaction } from "./invoice.reaction.ts"

export const SendReceiptReactionHandler = SendReceiptReaction.toLayer(({ cause }) =>
  Effect.gen(function* () {
    yield* Effect.sleep("2 seconds")
    yield* Effect.logInfo(`Receipt for ${cause.payload.invoiceId} sent: ${cause.payload.amount}`)
    return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
  })
).pipe(SendReceiptReaction.durable({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }))
