import { Command } from "@effect/ui"
import { InvoiceNotOpenError, IssueInvoiceErrorSchema } from "@will/example-base-shared/invoice-schema"
import { Effect, Schema } from "effect"
import { AppClient } from "../../platform/api/app-client.service.ts"
import { InvoiceBoardLoadedSchema, LoadFailedError } from "./invoice-board.schema.ts"

export class LoadCommand extends Command.Service<LoadCommand>()("invoices/Load", {
  args: {},
  success: InvoiceBoardLoadedSchema,
  error: LoadFailedError,
  mode: "switch"
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return () =>
        Effect.all({ invoices: api.queries.invoices(), log: api.queries.log() }).pipe(
          Effect.mapError(() => new LoadFailedError())
        )
    })
  )
}

export class IssueCommand extends Command.Service<IssueCommand>()("invoices/Issue", {
  args: { customer: Schema.String, total: Schema.Number },
  success: Schema.Void,
  error: IssueInvoiceErrorSchema
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return ({ customer, total }) =>
        api.commands
          .issueInvoice({ payload: { invoiceId: `inv_${crypto.randomUUID().slice(0, 8)}`, customer, total } })
          .pipe(Effect.asVoid, Effect.catchTags({ HttpClientError: Effect.die, SchemaError: Effect.die }))
    })
  )
}

export class PayCommand extends Command.Service<PayCommand>()("invoices/Pay", {
  args: { id: Schema.String },
  success: Schema.Void,
  error: InvoiceNotOpenError
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* AppClient
      return ({ id }) =>
        api.commands
          .payInvoice({ params: { id } })
          .pipe(Effect.asVoid, Effect.catchTags({ HttpClientError: Effect.die, SchemaError: Effect.die }))
    })
  )
}
