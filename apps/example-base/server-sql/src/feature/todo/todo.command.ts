import * as Command from "@will/core/command"
import { Schema } from "effect"
import { TodoAddedEvent, TodoCompletedEvent } from "./todo.event.ts"
import { AddTodoErrorSchema, TodoNotOpenError } from "./todo.schema.ts"

export const AddTodoCommand = Command.make("AddTodo", {
  payload: { todoId: Schema.String, listId: Schema.String, title: Schema.String, assignee: Schema.String },
  events: [TodoAddedEvent],
  error: AddTodoErrorSchema
})

export const CompleteTodoCommand = Command.make("CompleteTodo", {
  payload: { todoId: Schema.String },
  events: [TodoCompletedEvent],
  error: TodoNotOpenError
})
