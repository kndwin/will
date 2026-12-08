import * as Event from "@will/core/event"
import { Schema } from "effect"

export class TodoAddedEvent extends Event.Service<TodoAddedEvent>()("TodoAdded", {
  payload: { todoId: Schema.String, listId: Schema.String, title: Schema.String, assignee: Schema.String },
  key: (payload) => payload.todoId
}) {}

export class TodoCompletedEvent extends Event.Service<TodoCompletedEvent>()("TodoCompleted", {
  payload: { todoId: Schema.String, listId: Schema.String, title: Schema.String },
  key: (payload) => payload.todoId
}) {}

export class ListCompletedEvent extends Event.Service<ListCompletedEvent>()("ListCompleted", {
  payload: { listId: Schema.String },
  key: (payload) => payload.listId
}) {}

export class NotificationSentEvent extends Event.Service<NotificationSentEvent>()("NotificationSent", {
  payload: { notificationId: Schema.String, recipient: Schema.String, text: Schema.String },
  key: (payload) => payload.notificationId
}) {}

export class NotificationFailedEvent extends Event.Service<NotificationFailedEvent>()("NotificationFailed", {
  payload: { notificationId: Schema.String, recipient: Schema.String, text: Schema.String, reason: Schema.String },
  key: (payload) => payload.notificationId
}) {}
