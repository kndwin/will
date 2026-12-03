import { Effect } from "effect"
import { Activity } from "effect/workflow"
import { TodoNotifier } from "./todo-notifier.service.ts"
import { NotificationFailedEvent, NotificationSentEvent } from "./todo.event.ts"
import { NotificationUndeliverable } from "./todo.schema.ts"

export const make = (message: { readonly notificationId: string; readonly recipient: string; readonly text: string }) =>
  Activity.make({
    name: `notify-${message.recipient}`,
    error: NotificationUndeliverable,
    execute: Effect.flatMap(TodoNotifier, (notifier) => notifier.send(message))
  }).pipe(
    Effect.as(NotificationSentEvent.make(message)),
    Effect.catchTag("NotificationUndeliverable", (error) =>
      Effect.succeed(NotificationFailedEvent.make({ ...message, reason: error.reason }))
    )
  )
