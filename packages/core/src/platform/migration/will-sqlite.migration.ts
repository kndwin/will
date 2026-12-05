import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import { WillTablesConstant } from "./will-tables.constant.ts"

export const WillSqliteMigration = Effect.flatMap(SqlClient.SqlClient, (sql) =>
  Effect.forEach(WillTablesConstant.sqlite, (statement) => sql.unsafe(statement), { discard: true })
)
