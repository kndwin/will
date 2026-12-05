import { WillSqliteMigration } from "@will/core/migration-sqlite"
import { Migrator } from "effect/sql"
import { CreateInvoicesMigration } from "../../feature/invoice/invoice.migration.ts"

export const make = () =>
  Migrator.make<never>({})({
    loader: Migrator.fromRecord({
      "1_will": WillSqliteMigration,
      "2_create_invoices": CreateInvoicesMigration
    })
  })
