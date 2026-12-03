import { Will } from "@will/core/will"
import { WillMigration } from "@will/core/will-migration"
import { Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Migrator } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import * as InvoiceApi from "../../feature/invoice/invoice-api.make.ts"
import { CreateInvoicesMigration } from "../../feature/invoice/invoice.migration.ts"
import { InvoiceModule } from "../../feature/invoice/invoice.module.ts"
import { TodoNotifier } from "../../feature/todo/todo-notifier.service.ts"
import { CreateTodosMigration } from "../../feature/todo/todo.migration.ts"
import { TodoModule } from "../../feature/todo/todo.module.ts"
import { AppApi } from "../api/app.http-api.ts"
import * as LogApi from "../api/log-api.make.ts"

export const makeMigration = () =>
  Migrator.make<never>({})({
    loader: Migrator.fromRecord({
      "1_will": WillMigration,
      "2_create_invoices": CreateInvoicesMigration,
      "3_create_todos": CreateTodosMigration
    })
  })

export const makeWill = (options: { readonly unreachable: ReadonlyArray<string> } = { unreachable: [] }) =>
  Will.layer([InvoiceModule, TodoModule]).pipe(
    Layer.provide(TodoNotifier.layer(options)),
    Layer.provide(WorkflowEngine.layerMemory)
  )

export const make = () =>
  HttpApiBuilder.layer(AppApi).pipe(Layer.provide([InvoiceApi.make(), LogApi.make()]), Layer.provide(makeWill()))
