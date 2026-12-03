import { ChangeFeed } from "@warp/server/change-feed"
import { ShapeSources } from "@warp/server/shape-sources"
import * as WarpServer from "@warp/server/warp-server"
import { Will } from "@will/core/will"
import { WillMigration } from "@will/core/will-migration"
import * as InvoiceApi from "@will/example-base-server/invoice-api"
import { CreateInvoicesMigration } from "@will/example-base-server/invoice-migration"
import { InvoiceModule } from "@will/example-base-server/invoice-module"
import * as LogApi from "@will/example-base-server/log-api"
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { HttpApiBuilder } from "effect/http-api"
import { Migrator } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import { InvoiceShapeSource } from "../../feature/invoice/invoice.shape-source.ts"
import { CommandShapeSource, EventShapeSource, ReactionShapeSource } from "../../feature/log/log.shape-source.ts"
import { AppApi } from "../api/app.http-api.ts"

export const makeShapes = () =>
  ShapeSources.layer([InvoiceShapeSource, CommandShapeSource, EventShapeSource, ReactionShapeSource])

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
      InvoiceApi.make(),
      LogApi.make(),
      WarpServer.make(AppApi, { streamsUrl: config.streamsUrl, publicStreamsUrl: config.publicStreamsUrl })
    ]),
    Layer.provide(Will.layer([InvoiceModule]).pipe(Layer.provide(WorkflowEngine.layerMemory))),
    Layer.provide([makeShapes(), ChangeFeed.sqlite]),
    Layer.provide(FetchHttpClient.layer)
  )
