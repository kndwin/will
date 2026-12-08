import { DispatchedSchema, LogSchema } from "@will/core/will-schema"
import { Schema } from "effect"
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "effect/http-api"
import {
  InvoiceAlreadyExistsError,
  InvoiceCustomerMissingError,
  InvoiceNotOpenError,
  InvoiceRowSchema,
  InvoiceTotalInvalidError,
  IssueInvoicePayloadSchema
} from "../../feature/invoice/invoice.schema.ts"

export const CommandsGroup = HttpApiGroup.make("commands").add(
  HttpApiEndpoint.post("issueInvoice", "/invoices", {
    payload: IssueInvoicePayloadSchema,
    success: DispatchedSchema,
    error: [
      InvoiceCustomerMissingError.pipe(HttpApiSchema.status(400)),
      InvoiceTotalInvalidError.pipe(HttpApiSchema.status(400)),
      InvoiceAlreadyExistsError.pipe(HttpApiSchema.status(409))
    ]
  }),
  HttpApiEndpoint.post("payInvoice", "/invoices/:id/pay", {
    params: { id: Schema.String },
    success: DispatchedSchema,
    error: InvoiceNotOpenError.pipe(HttpApiSchema.status(409))
  })
)

export const QueriesGroup = HttpApiGroup.make("queries").add(
  HttpApiEndpoint.get("invoices", "/invoices", { success: Schema.Array(InvoiceRowSchema) }),
  HttpApiEndpoint.get("log", "/log", { success: LogSchema })
)

export const CommandsApi = HttpApi.make("invoices").add(CommandsGroup)

export const AppApi = HttpApi.make("invoices").add(CommandsGroup).add(QueriesGroup)
