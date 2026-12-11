import { Effect } from "effect"
import type { TodoNotifier } from "./todo-notifier.service.ts"
import { NotificationFailedEvent, NotificationSentEvent } from "./todo.event.make.ts"

export const make = (
  notifier: TodoNotifier["Service"],
  message: { readonly notificationId: string; readonly recipient: string; readonly text: string }
) =>
  notifier.send(message).pipe(
    Effect.as(NotificationSentEvent.make(message)),
    Effect.catchTag("NotificationUndeliverableError", (error) =>
      Effect.succeed(NotificationFailedEvent.make({ ...message, reason: error.reason }))
    )
  )
