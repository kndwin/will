import { Effect } from "effect"
import { SqlClient } from "effect/sql"

export const CreateTodosMigration = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient
  yield* sql`
    CREATE TABLE todos (
      id text PRIMARY KEY,
      "listId" text NOT NULL,
      title text NOT NULL,
      assignee text NOT NULL,
      status text NOT NULL
    )`
  yield* sql`CREATE TABLE completed_lists (id text PRIMARY KEY)`
  yield* sql`
    CREATE TABLE notifications (
      id text PRIMARY KEY,
      recipient text NOT NULL,
      text text NOT NULL,
      status text NOT NULL,
      reason text NOT NULL
    )`
})
