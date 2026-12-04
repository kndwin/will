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

export class NotificationUndeliverableError extends Schema.TaggedError<NotificationUndeliverableError>()(
  "NotificationUndeliverableError",
  { recipient: Schema.String, reason: Schema.String }
) {}

export class TodoTitleMissingError extends Schema.TaggedError<TodoTitleMissingError>()("TodoTitleMissingError", {
  todoId: Schema.String
}) {}

export class TodoListCompleteError extends Schema.TaggedError<TodoListCompleteError>()("TodoListCompleteError", {
  todoId: Schema.String,
  listId: Schema.String
}) {}

export class TodoAlreadyExistsError extends Schema.TaggedError<TodoAlreadyExistsError>()("TodoAlreadyExistsError", {
  todoId: Schema.String
}) {}

export class TodoNotOpenError extends Schema.TaggedError<TodoNotOpenError>()("TodoNotOpenError", {
  todoId: Schema.String
}) {}

export const AddTodoErrorSchema = Schema.Union([TodoTitleMissingError, TodoListCompleteError, TodoAlreadyExistsError])
