import { Will } from "@will/core/will"
import { WillMigration } from "@will/core/will-migration"
import { AppApi } from "@will/example-base-shared/app-http-api"
import * as CommandsApi from "@will/example-base-shared/commands-api"
import { CreateInvoicesMigration } from "@will/example-base-shared/invoice-migration"
import * as QueriesApi from "@will/example-base-shared/queries-api"
import { Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Migrator } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import { InvoiceModule } from "../../feature/invoice/invoice.module.ts"
import { InvoicesQuery } from "../../feature/invoice/invoice.query.ts"

export const makeMigration = () =>
  Migrator.make<never>({})({
    loader: Migrator.fromRecord({
      "1_will": WillMigration,
      "2_create_invoices": CreateInvoicesMigration
    })
  })

export const makeWill = () => Will.layer([InvoiceModule]).pipe(Layer.provide(WorkflowEngine.layerMemory))

export const make = () =>
  HttpApiBuilder.layer(AppApi).pipe(
    Layer.provide([CommandsApi.make(), QueriesApi.make({ invoices: InvoicesQuery })]),
    Layer.provide(makeWill())
  )
