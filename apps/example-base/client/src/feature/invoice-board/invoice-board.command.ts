import { Command } from "@effect/ui"
import { Effect, Schema } from "effect"
import { AppClient } from "../../platform/api/app-client.service.ts"
import { InvoiceBoardMessageSchema } from "./invoice-board.schema.ts"

const getReason = (error: unknown) => {
  if (typeof error === "object" && error !== null && "reason" in error) {
    return String(error.reason)
  }
  if (typeof error === "object" && error !== null && "invoiceId" in error) {
    return `${String(error.invoiceId)} is not open.`
  }
  return "The server didn't answer."
}

const settled = Effect.match({
  onSuccess: () => InvoiceBoardMessageSchema.Dispatched(),
  onFailure: (error: unknown) => InvoiceBoardMessageSchema.Failed({ reason: getReason(error) })
})

export class LoadCommand extends Command.Service<LoadCommand>()("invoices/Load", {
  args: {},
  success: InvoiceBoardMessageSchema,
  mode: "switch"
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return () =>
        Effect.all({ invoices: api.queries.invoices(), log: api.queries.log() }).pipe(
          Effect.match({
            onSuccess: (loaded) => InvoiceBoardMessageSchema.Loaded(loaded),
            onFailure: (error) => InvoiceBoardMessageSchema.Failed({ reason: getReason(error) })
          })
        )
    })
  )
}

export class IssueCommand extends Command.Service<IssueCommand>()("invoices/Issue", {
  args: { customer: Schema.String, total: Schema.Number },
  success: InvoiceBoardMessageSchema
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return ({ customer, total }) =>
        api.commands
          .issueInvoice({ payload: { invoiceId: `inv_${crypto.randomUUID().slice(0, 8)}`, customer, total } })
          .pipe(settled)
    })
  )
}

export class PayCommand extends Command.Service<PayCommand>()("invoices/Pay", {
  args: { id: Schema.String },
  success: InvoiceBoardMessageSchema
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return ({ id }) => api.commands.payInvoice({ params: { id } }).pipe(settled)
    })
  )
}
