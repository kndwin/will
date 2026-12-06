import { Will } from "@will/core/will"
import { AppApi } from "@will/example-base-shared/app-http-api"
import * as CommandsApi from "@will/example-base-shared/commands-api"
import * as QueriesApi from "@will/example-base-shared/queries-api"
import { Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { WorkflowEngine } from "effect/workflow"
import { SendReceiptReactionHandler } from "@will/example-base-shared/invoice-reaction-handler"
import { IssueInvoiceCommandHandler, PayInvoiceCommandHandler } from "../../feature/invoice/invoice.command-handler.ts"
import { InvoiceModule } from "../../feature/invoice/invoice.module.ts"
import { InvoicesQuery } from "../../feature/invoice/invoice.query.ts"

export const makeWill = () =>
  Will.layer([InvoiceModule]).pipe(
    Layer.provide([IssueInvoiceCommandHandler, PayInvoiceCommandHandler, SendReceiptReactionHandler]),
    Layer.provide(WorkflowEngine.layerMemory)
  )

export const make = () =>
  HttpApiBuilder.layer(AppApi).pipe(
    Layer.provide([CommandsApi.make(), QueriesApi.make({ invoices: InvoicesQuery })]),
    Layer.provide(makeWill())
  )
