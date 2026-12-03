import { DispatchedSchema } from "@will/core/will-schema"
import { Schema } from "effect"
import { HttpApiEndpoint, HttpApiGroup, HttpApiSchema } from "effect/http-api"
import { InvoiceNotOpen, InvoiceRejected, InvoiceRowSchema, IssueInvoicePayloadSchema } from "./invoice.schema.ts"

export const InvoicesGroup = HttpApiGroup.make("invoices").add(
  HttpApiEndpoint.get("list", "/invoices", { success: Schema.Array(InvoiceRowSchema) }),
  HttpApiEndpoint.post("issue", "/invoices", {
    payload: IssueInvoicePayloadSchema,
    success: DispatchedSchema,
    error: InvoiceRejected.pipe(HttpApiSchema.status(400))
  }),
  HttpApiEndpoint.post("pay", "/invoices/:id/pay", {
    params: { id: Schema.String },
    success: DispatchedSchema,
    error: InvoiceNotOpen.pipe(HttpApiSchema.status(409))
  })
)
