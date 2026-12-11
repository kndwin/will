import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import {
  ListCompletedEvent,
  NotificationFailedEvent,
  NotificationSentEvent,
  TodoAddedEvent,
  TodoCompletedEvent
} from "./todo.event.make.ts"

export const TodoAddedEventHandler = TodoAddedEvent.toLayer(
  Effect.map(
    SqlClient.SqlClient,
    (sql) =>
      ({ payload }) =>
        sql`
      INSERT INTO todos (id, "listId", title, assignee, status)
      VALUES (${payload.todoId}, ${payload.listId}, ${payload.title}, ${payload.assignee}, 'open')`
  )
)

export const TodoCompletedEventHandler = TodoCompletedEvent.toLayer(
  Effect.map(
    SqlClient.SqlClient,
    (sql) =>
      ({ payload }) =>
        sql`UPDATE todos SET status = 'done' WHERE id = ${payload.todoId}`
  )
)

export const ListCompletedEventHandler = ListCompletedEvent.toLayer(
  Effect.map(
    SqlClient.SqlClient,
    (sql) =>
      ({ payload }) =>
        sql`INSERT INTO completed_lists (id) VALUES (${payload.listId})`
  )
)

export const NotificationSentEventHandler = NotificationSentEvent.toLayer(
  Effect.map(
    SqlClient.SqlClient,
    (sql) =>
      ({ payload }) =>
        sql`
      INSERT INTO notifications (id, recipient, text, status, reason)
      VALUES (${payload.notificationId}, ${payload.recipient}, ${payload.text}, 'sent', '')`
  )
)

export const NotificationFailedEventHandler = NotificationFailedEvent.toLayer(
  Effect.map(
    SqlClient.SqlClient,
    (sql) =>
      ({ payload }) =>
        sql`
      INSERT INTO notifications (id, recipient, text, status, reason)
      VALUES (${payload.notificationId}, ${payload.recipient}, ${payload.text}, 'failed', ${payload.reason})`
  )
)
