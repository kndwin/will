import { Query } from "effect-qb"
import * as Sqlite from "effect-qb/sqlite"
import { InvoiceTable } from "./invoice.table.ts"

export const CreateInvoicesMigration = Sqlite.Executor.make().execute(Query.createTable(InvoiceTable))
