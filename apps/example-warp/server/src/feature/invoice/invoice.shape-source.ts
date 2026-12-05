import * as SqlShape from "@warp/server/sql-shape"
import { InvoiceShape } from "./invoice.shape.ts"

export const InvoiceShapeSource = SqlShape.make(InvoiceShape, { table: "invoices", whereSql: (sql) => sql`1 = 1` })
