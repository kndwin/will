import * as Command from "@will/core/command"
import { Schema } from "effect"
import { TodoAddedEvent, TodoCompletedEvent } from "./todo.event.make.ts"
import { AddTodoErrorSchema, TodoNotOpenError } from "./todo.schema.ts"

export class AddTodoCommand extends Command.Service<AddTodoCommand>()("AddTodo", {
  payload: { todoId: Schema.String, listId: Schema.String, title: Schema.String, assignee: Schema.String },
  events: [TodoAddedEvent],
  error: AddTodoErrorSchema
}) {}

export class CompleteTodoCommand extends Command.Service<CompleteTodoCommand>()("CompleteTodo", {
  payload: { todoId: Schema.String },
  events: [TodoCompletedEvent],
  error: TodoNotOpenError
}) {}
