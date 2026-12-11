import { Effect, Random, Schedule } from "effect"
import { ReceiptFailedEvent, ReceiptSentEvent } from "./invoice.event.make.ts"
import { SendReceiptReaction } from "./invoice.reaction.make.ts"

export const SendReceiptReactionHandler = SendReceiptReaction.toLayer(({ cause }) =>
  Effect.gen(function* () {
    yield* Effect.sleep("2 seconds")
    const roll = yield* Random.next
    if (roll < 0.2) {
      yield* Effect.logWarning(`Receipt for ${cause.payload.invoiceId} could not be sent`)
      return [ReceiptFailedEvent.make({ invoiceId: cause.payload.invoiceId })]
    }
    yield* Effect.logInfo(`Receipt for ${cause.payload.invoiceId} sent: ${cause.payload.amount}`)
    return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
  })
).pipe(SendReceiptReaction.durable({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }))
