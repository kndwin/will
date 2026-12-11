import { Will } from "@will/core/will"
import { AppApi } from "@will/example-base-shared/app-http-api"
import * as CommandsApi from "@will/example-base-shared/commands-api"
import * as QueriesApi from "@will/example-base-shared/queries-api"
import { Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { WorkflowEngine } from "effect/workflow"
import { IssueInvoiceCommand, PayInvoiceCommand } from "@will/example-base-shared/invoice-command"
import { SendReceiptReaction } from "@will/example-base-shared/invoice-reaction"
import { SendReceiptReactionHandler } from "@will/example-base-shared/invoice-reaction-handler"
import {
  IssueInvoiceCommandHandler,
  PayInvoiceCommandHandler
} from "../../feature/invoice/invoice.command.layer.live.ts"
import {
  InvoiceIssuedEventHandler,
  InvoicePaidEventHandler,
  ReceiptFailedEventHandler,
  ReceiptSentEventHandler
} from "../../feature/invoice/invoice.event.layer.live.ts"
import { InvoicesQuery } from "../../feature/invoice/invoice.query.ts"

export const makeWill = () =>
  Will.layer({
    commands: [IssueInvoiceCommand, PayInvoiceCommand],
    reactions: [SendReceiptReaction]
  }).pipe(
    Layer.provide([
      IssueInvoiceCommandHandler,
      PayInvoiceCommandHandler,
      SendReceiptReactionHandler,
      InvoiceIssuedEventHandler,
      InvoicePaidEventHandler,
      ReceiptSentEventHandler,
      ReceiptFailedEventHandler
    ]),
    Layer.provide(WorkflowEngine.layerMemory)
  )

export const make = () =>
  HttpApiBuilder.layer(AppApi).pipe(
    Layer.provide([CommandsApi.make(), QueriesApi.make({ invoices: InvoicesQuery })]),
    Layer.provide(makeWill())
  )
