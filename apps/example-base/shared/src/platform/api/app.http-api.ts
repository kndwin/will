import { DispatchedSchema, LogSchema } from "@will/core/will-schema"
import { Schema } from "effect"
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "effect/http-api"
import {
  InvoiceNotOpen,
  InvoiceRejected,
  InvoiceRowSchema,
  IssueInvoicePayloadSchema
} from "../../feature/invoice/invoice.schema.ts"

export const CommandsGroup = HttpApiGroup.make("commands").add(
  HttpApiEndpoint.post("issueInvoice", "/invoices", {
    payload: IssueInvoicePayloadSchema,
    success: DispatchedSchema,
    error: InvoiceRejected.pipe(HttpApiSchema.status(400))
  }),
  HttpApiEndpoint.post("payInvoice", "/invoices/:id/pay", {
    params: { id: Schema.String },
    success: DispatchedSchema,
    error: InvoiceNotOpen.pipe(HttpApiSchema.status(409))
  })
)

export const QueriesGroup = HttpApiGroup.make("queries").add(
  HttpApiEndpoint.get("invoices", "/invoices", { success: Schema.Array(InvoiceRowSchema) }),
  HttpApiEndpoint.get("log", "/log", { success: LogSchema })
)

export const CommandsApi = HttpApi.make("invoices").add(CommandsGroup)

export const AppApi = HttpApi.make("invoices").add(CommandsGroup).add(QueriesGroup)
