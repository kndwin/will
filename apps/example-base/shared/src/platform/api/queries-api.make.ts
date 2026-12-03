import { Will } from "@will/core/will"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { SqlClient, type SqlError } from "effect/sql"
import type { InvoiceRowSchema } from "../../feature/invoice/invoice.schema.ts"
import { AppApi } from "./app.http-api.ts"

export const make = (queries: {
  readonly invoices: Effect.Effect<ReadonlyArray<typeof InvoiceRowSchema.Type>, SqlError.SqlError, SqlClient.SqlClient>
}) =>
  HttpApiBuilder.group(
    AppApi,
    "queries",
    Effect.fn(function* (handlers) {
      const sql = yield* SqlClient.SqlClient
      const will = yield* Will
      const invoices = Effect.orDie(Effect.provideService(queries.invoices, SqlClient.SqlClient, sql))
      return handlers.handleAll({
        invoices: () => invoices,
        log: () => will.log
      })
    })
  )
