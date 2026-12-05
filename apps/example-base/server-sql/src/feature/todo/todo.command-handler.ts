import * as CommandHandler from "@will/core/command-handler"
import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import { AddTodoCommand, CompleteTodoCommand } from "./todo.command.ts"
import { TodoAddedEvent, TodoCompletedEvent } from "./todo.event.ts"
import {
  TodoAlreadyExistsError,
  TodoListCompleteError,
  TodoNotOpenError,
  TodoTitleMissingError
} from "./todo.schema.ts"

export const AddTodoCommandHandler = CommandHandler.make(AddTodoCommand, ({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const title = payload.title.trim()
    if (title === "") {
      return yield* new TodoTitleMissingError({ todoId: payload.todoId })
    }
    const closed = yield* Effect.orDie(sql`SELECT id FROM completed_lists WHERE id = ${payload.listId}`)
    if (closed.length > 0) {
      return yield* new TodoListCompleteError({ todoId: payload.todoId, listId: payload.listId })
    }
    const existing = yield* Effect.orDie(sql`SELECT id FROM todos WHERE id = ${payload.todoId}`)
    if (existing.length > 0) {
      return yield* new TodoAlreadyExistsError({ todoId: payload.todoId })
    }
    return [TodoAddedEvent.make({ ...payload, title })]
  })
)

export const CompleteTodoCommandHandler = CommandHandler.make(CompleteTodoCommand, ({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const rows = yield* Effect.orDie(
      sql<{ readonly listId: string; readonly title: string }>`
        SELECT "listId", title FROM todos WHERE id = ${payload.todoId} AND status = 'open'`
    )
    const todo = rows[0]
    if (todo === undefined) {
      return yield* new TodoNotOpenError({ todoId: payload.todoId })
    }
    return [TodoCompletedEvent.make({ todoId: payload.todoId, listId: todo.listId, title: todo.title })]
  })
)
