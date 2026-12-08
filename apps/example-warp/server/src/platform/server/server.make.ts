import { ChangeFeed } from "@warp/server/change-feed"
import { ShapeSources } from "@warp/server/shape-sources"
import * as WarpServer from "@warp/server/warp-server"
import { Will } from "@will/core/will"
import {
  IssueInvoiceCommandHandler,
  PayInvoiceCommandHandler
} from "@will/example-base-server-sql/invoice-command-handler"
import {
  InvoiceIssuedEventHandler,
  InvoicePaidEventHandler,
  ReceiptFailedEventHandler,
  ReceiptSentEventHandler
} from "@will/example-base-server-sql/invoice-event-handler"
import { IssueInvoiceCommand, PayInvoiceCommand } from "@will/example-base-shared/invoice-command"
import { SendReceiptReaction } from "@will/example-base-shared/invoice-reaction"
import { SendReceiptReactionHandler } from "@will/example-base-shared/invoice-reaction-handler"
import * as CommandsApi from "@will/example-base-shared/commands-api"
import { CreateInvoicesMigration } from "@will/example-base-server-sql/invoice-migration"
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { HttpApiBuilder } from "effect/http-api"
import { Migrator } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import { InvoiceShapeSource } from "../../feature/invoice/invoice.shape-source.ts"
import { AppApi } from "../api/app.http-api.ts"

export const makeShapes = () => ShapeSources.layer([InvoiceShapeSource])
import { WillMigration } from "../will/will.migration.ts"

export const makeMigration = () =>
  Migrator.make<never>({})({
    loader: Migrator.fromRecord({
      "1_will": WillMigration,
      "2_create_invoices": CreateInvoicesMigration,
      "3_warp_outbox": WarpServer.makeMigration().pipe(Effect.provide([makeShapes(), ChangeFeed.sqlite]))
    })
  })

export const make = (config: { readonly streamsUrl: string; readonly publicStreamsUrl?: string | undefined }) =>
  HttpApiBuilder.layer(AppApi).pipe(
    Layer.provide([
      CommandsApi.make(),
      WarpServer.make(AppApi, { streamsUrl: config.streamsUrl, publicStreamsUrl: config.publicStreamsUrl })
    ]),
    Layer.provide(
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
    ),
    Layer.provide([makeShapes(), ChangeFeed.sqlite]),
    Layer.provide(FetchHttpClient.layer)
  )
