import { Command } from "@effect/ui"
import { InvoiceNotOpen, InvoiceRejected } from "@will/example-base-shared/invoice-schema"
import { Effect, Schema } from "effect"
import { AppClient } from "../../platform/api/app-client.service.ts"
import { InvoiceBoardLoadedSchema, LoadFailed } from "./invoice-board.schema.ts"

export class LoadCommand extends Command.Service<LoadCommand>()("invoices/Load", {
  args: {},
  success: InvoiceBoardLoadedSchema,
  error: LoadFailed,
  mode: "switch"
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return () =>
        Effect.all({ invoices: api.queries.invoices(), log: api.queries.log() }).pipe(
          Effect.mapError(() => new LoadFailed({ reason: "The server didn't answer." }))
        )
    })
  )
}

export class IssueCommand extends Command.Service<IssueCommand>()("invoices/Issue", {
  args: { customer: Schema.String, total: Schema.Number },
  success: Schema.Void,
  error: InvoiceRejected
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return ({ customer, total }) =>
        api.commands
          .issueInvoice({ payload: { invoiceId: `inv_${crypto.randomUUID().slice(0, 8)}`, customer, total } })
          .pipe(
            Effect.asVoid,
            Effect.catch((error) => {
              if (error._tag === "InvoiceRejected") {
                return Effect.fail(error)
              }
              return Effect.die(error)
            })
          )
    })
  )
}

export class PayCommand extends Command.Service<PayCommand>()("invoices/Pay", {
  args: { id: Schema.String },
  success: Schema.Void,
  error: InvoiceNotOpen
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return ({ id }) =>
        api.commands.payInvoice({ params: { id } }).pipe(
          Effect.asVoid,
          Effect.catch((error) => {
            if (error._tag === "InvoiceNotOpen") {
              return Effect.fail(error)
            }
            return Effect.die(error)
          })
        )
    })
  )
}
