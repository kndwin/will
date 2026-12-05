import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import { WillTablesConstant } from "./will-tables.constant.ts"

export const WillPostgresMigration = Effect.flatMap(SqlClient.SqlClient, (sql) =>
  Effect.forEach(WillTablesConstant.postgres, (statement) => sql.unsafe(statement), { discard: true })
)
