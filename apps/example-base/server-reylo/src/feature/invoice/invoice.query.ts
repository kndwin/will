import { InvoiceRowSchema } from "@will/example-base-shared/invoice-schema"
import { Effect, Schema } from "effect"
import { invoices } from "../../platform/query/query.generated.ts"
import * as ReyloSql from "../../platform/reylo-sql/reylo-sql.make.ts"

const decodeRows = Schema.decodeUnknownEffect(Schema.Array(InvoiceRowSchema))

export const InvoicesQuery = ReyloSql.makeRun(invoices, {}).pipe(
  Effect.flatMap((rows) => Effect.orDie(decodeRows(rows)))
)
