import { Will } from "@will/core/will"
import { Effect, Schema } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { SqlClient } from "effect/sql"
import { IssueInvoiceCommand, PayInvoiceCommand } from "./invoice.command.ts"
import { AppApi } from "../../platform/api/app.http-api.ts"
import { InvoiceRowSchema, type IssueInvoicePayloadSchema } from "./invoice.schema.ts"

export const make = () =>
  HttpApiBuilder.group(
    AppApi,
    "invoices",
    Effect.fn(function* (handlers) {
      const sql = yield* SqlClient.SqlClient
      const will = yield* Will
      const decodeRows = Schema.decodeUnknownEffect(Schema.Array(InvoiceRowSchema))
      const list = Effect.orDie(Effect.flatMap(sql`SELECT * FROM invoices ORDER BY id`, decodeRows))
      const issue = (payload: typeof IssueInvoicePayloadSchema.Type) =>
        Effect.catchTag(will.dispatch(IssueInvoiceCommand, payload), "UnknownCommand", (error) => Effect.die(error))
      const pay = (invoiceId: string) =>
        Effect.catchTag(will.dispatch(PayInvoiceCommand, { invoiceId }), "UnknownCommand", (error) => Effect.die(error))
      return handlers.handleAll({
        list: () => list,
        issue: ({ payload }) => issue(payload),
        pay: ({ params }) => pay(params.id)
      })
    })
  )
