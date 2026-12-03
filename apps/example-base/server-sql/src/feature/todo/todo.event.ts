import * as Event from "@will/core/event"
import { Schema } from "effect"

export const TodoAddedEvent = Event.make("TodoAdded", {
  payload: { todoId: Schema.String, listId: Schema.String, title: Schema.String, assignee: Schema.String },
  key: (payload) => payload.todoId
})

export const TodoCompletedEvent = Event.make("TodoCompleted", {
  payload: { todoId: Schema.String, listId: Schema.String, title: Schema.String },
  key: (payload) => payload.todoId
})

export const ListCompletedEvent = Event.make("ListCompleted", {
  payload: { listId: Schema.String },
  key: (payload) => payload.listId
})

export const NotificationSentEvent = Event.make("NotificationSent", {
  payload: { notificationId: Schema.String, recipient: Schema.String, text: Schema.String },
  key: (payload) => payload.notificationId
})

export const NotificationFailedEvent = Event.make("NotificationFailed", {
  payload: { notificationId: Schema.String, recipient: Schema.String, text: Schema.String, reason: Schema.String },
  key: (payload) => payload.notificationId
})
