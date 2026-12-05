import { InvoiceRowSchema } from "@will/example-base-shared/invoice-schema"
import { Effect, Schema } from "effect"
import { SqlClient } from "effect/sql"

const decodeRows = Schema.decodeUnknownEffect(Schema.Array(InvoiceRowSchema))

export const InvoicesQuery = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient
  const rows = yield* sql`SELECT id, customer, total, status, receipt FROM invoices ORDER BY id`
  return yield* Effect.orDie(decodeRows(rows))
})
