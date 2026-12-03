import { NodeRuntime } from "@effect/platform-node"
import { SqliteClient } from "@effect/sql-sqlite-node"
import { WillMigration } from "@will/core/will-migration"
import { CreateInvoicesMigration } from "@will/example-base-shared/invoice-migration"
import { Effect } from "effect"
import { Migrator } from "effect/sql"

Migrator.make<never>({})({
  loader: Migrator.fromRecord({ "1_will": WillMigration, "2_create_invoices": CreateInvoicesMigration })
}).pipe(
  Effect.provide(SqliteClient.layer({ filename: process.env["DATABASE_FILE"] ?? "reylo/dev.db" })),
  NodeRuntime.runMain
)
