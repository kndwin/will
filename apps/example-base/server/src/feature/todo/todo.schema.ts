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
  text: Schema.String
})

export class TodoRejected extends Schema.TaggedError<TodoRejected>()("TodoRejected", {
  reason: Schema.String
}) {}

export class TodoNotOpen extends Schema.TaggedError<TodoNotOpen>()("TodoNotOpen", {
  todoId: Schema.String
}) {}
