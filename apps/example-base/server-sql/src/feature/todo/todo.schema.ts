import { Schema } from "effect"

export const TodoRowSchema = Schema.Struct({
  id: Schema.String,
  listId: Schema.String,
  title: Schema.String,
  assignee: Schema.String,
  status: Schema.Literals(["open", "done"])
})

export const NotificationRowSchema = Schema.Struct({
  id: Schema.String,
  recipient: Schema.String,
  text: Schema.String,
  status: Schema.Literals(["sent", "failed"]),
  reason: Schema.String
})

export class NotificationUndeliverable extends Schema.TaggedError<NotificationUndeliverable>()(
  "NotificationUndeliverable",
  { recipient: Schema.String, reason: Schema.String }
) {}

export class TodoRejected extends Schema.TaggedError<TodoRejected>()("TodoRejected", {
  reason: Schema.String
}) {}

export class TodoNotOpen extends Schema.TaggedError<TodoNotOpen>()("TodoNotOpen", {
  todoId: Schema.String
}) {}
