import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import {
  ListCompletedEvent,
  NotificationFailedEvent,
  NotificationSentEvent,
  TodoAddedEvent,
  TodoCompletedEvent
} from "./todo.event.ts"

export const TodoAddedEventHandler = TodoAddedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`
      INSERT INTO todos (id, "listId", title, assignee, status)
      VALUES (${payload.todoId}, ${payload.listId}, ${payload.title}, ${payload.assignee}, 'open')`
  })
)

export const TodoCompletedEventHandler = TodoCompletedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`UPDATE todos SET status = 'done' WHERE id = ${payload.todoId}`
  })
)

export const ListCompletedEventHandler = ListCompletedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`INSERT INTO completed_lists (id) VALUES (${payload.listId})`
  })
)

export const NotificationSentEventHandler = NotificationSentEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`
      INSERT INTO notifications (id, recipient, text, status, reason)
      VALUES (${payload.notificationId}, ${payload.recipient}, ${payload.text}, 'sent', '')`
  })
)

export const NotificationFailedEventHandler = NotificationFailedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`
      INSERT INTO notifications (id, recipient, text, status, reason)
      VALUES (${payload.notificationId}, ${payload.recipient}, ${payload.text}, 'failed', ${payload.reason})`
  })
)
