import { Query } from "effect-qb"
import * as QbSql from "../../platform/qb-sql/qb-sql.make.ts"
import { InvoiceTable } from "./invoice.table.ts"

export const CreateInvoicesMigration = QbSql.makeRun(Query.createTable(InvoiceTable))
