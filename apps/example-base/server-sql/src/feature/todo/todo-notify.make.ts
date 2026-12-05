import { Effect } from "effect"
import { TodoNotifier } from "./todo-notifier.service.ts"
import { NotificationFailedEvent, NotificationSentEvent } from "./todo.event.ts"

export const make = (message: { readonly notificationId: string; readonly recipient: string; readonly text: string }) =>
  Effect.flatMap(TodoNotifier, (notifier) => notifier.send(message)).pipe(
    Effect.as(NotificationSentEvent.make(message)),
    Effect.catchTag("NotificationUndeliverableError", (error) =>
      Effect.succeed(NotificationFailedEvent.make({ ...message, reason: error.reason }))
    )
  )
