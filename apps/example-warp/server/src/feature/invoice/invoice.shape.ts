import * as Shape from "@warp/schema/shape"
import { InvoiceRowSchema } from "@will/example-base-server/invoice-schema"

export const InvoiceShape = Shape.make("invoices", { params: {}, row: InvoiceRowSchema, key: "id" })
