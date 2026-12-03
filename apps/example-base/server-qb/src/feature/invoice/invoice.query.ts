import { InvoiceRowSchema } from "@will/example-base-shared/invoice-schema"
import { Effect, Schema } from "effect"
import { Query } from "effect-qb"
import * as QbSql from "../../platform/qb-sql/qb-sql.make.ts"
import { InvoiceTable } from "./invoice.table.ts"

const decodeRows = Schema.decodeUnknownEffect(Schema.Array(InvoiceRowSchema))

export const InvoicesQuery = QbSql.makeRun(
  Query.select({
    id: InvoiceTable.id,
    customer: InvoiceTable.customer,
    total: InvoiceTable.total,
    status: InvoiceTable.status,
    receipt: InvoiceTable.receipt
  }).pipe(Query.from(InvoiceTable), Query.orderBy(InvoiceTable.id))
).pipe(Effect.flatMap((rows) => Effect.orDie(decodeRows(rows))))
