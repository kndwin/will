import { Will } from "@will/core/will"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { IssueInvoiceCommand, PayInvoiceCommand } from "../../feature/invoice/invoice.command.make.ts"
import type { IssueInvoicePayloadSchema } from "../../feature/invoice/invoice.schema.ts"
import { CommandsApi } from "./app.http-api.ts"

export const make = () =>
  HttpApiBuilder.group(
    CommandsApi,
    "commands",
    Effect.fn(function* (handlers) {
      const will = yield* Will
      const issue = (payload: typeof IssueInvoicePayloadSchema.Type) =>
        Effect.catchTag(will.dispatch(IssueInvoiceCommand, payload), "UnknownCommandError", (error) =>
          Effect.die(error)
        )
      const pay = (invoiceId: string) =>
        Effect.catchTag(will.dispatch(PayInvoiceCommand, { invoiceId }), "UnknownCommandError", (error) =>
          Effect.die(error)
        )
      return handlers.handleAll({
        issueInvoice: ({ payload }) => issue(payload),
        payInvoice: ({ params }) => pay(params.id)
      })
    })
  )
