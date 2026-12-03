import * as Shape from "@warp/schema/shape"
import { InvoiceRowSchema } from "@will/example-base-shared/invoice-schema"

export const InvoiceShape = Shape.make("invoices", { params: {}, row: InvoiceRowSchema, key: "id" })
