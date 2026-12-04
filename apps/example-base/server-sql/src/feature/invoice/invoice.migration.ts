import { Effect } from "effect"
import { SqlClient } from "effect/sql"

export const CreateInvoicesMigration = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient
  yield* sql`
    CREATE TABLE invoices (
      id text PRIMARY KEY NOT NULL,
      customer text NOT NULL,
      total integer NOT NULL CHECK (total > 0),
      status text NOT NULL,
      receipt text NOT NULL
    )`
})
