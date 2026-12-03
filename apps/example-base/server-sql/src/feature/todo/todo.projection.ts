import * as Projection from "@will/core/projection"
import {
  ListCompletedEvent,
  NotificationFailedEvent,
  NotificationSentEvent,
  TodoAddedEvent,
  TodoCompletedEvent
} from "./todo.event.ts"

export const TodoProjection = Projection.make([TodoAddedEvent, TodoCompletedEvent], (sql) => ({
  TodoAdded: ({ payload }) => sql`
    INSERT INTO todos (id, "listId", title, assignee, status)
    VALUES (${payload.todoId}, ${payload.listId}, ${payload.title}, ${payload.assignee}, 'open')`,
  TodoCompleted: ({ payload }) => sql`UPDATE todos SET status = 'done' WHERE id = ${payload.todoId}`
}))

export const ListProjection = Projection.make([ListCompletedEvent], (sql) => ({
  ListCompleted: ({ payload }) => sql`INSERT INTO completed_lists (id) VALUES (${payload.listId})`
}))

export const NotificationProjection = Projection.make([NotificationSentEvent, NotificationFailedEvent], (sql) => ({
  NotificationSent: ({ payload }) => sql`
    INSERT INTO notifications (id, recipient, text, status, reason)
    VALUES (${payload.notificationId}, ${payload.recipient}, ${payload.text}, 'sent', '')`,
  NotificationFailed: ({ payload }) => sql`
    INSERT INTO notifications (id, recipient, text, status, reason)
    VALUES (${payload.notificationId}, ${payload.recipient}, ${payload.text}, 'failed', ${payload.reason})`
}))
