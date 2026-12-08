import * as DurableStreamCollection from "@warp/client/durable-stream-collection"
import { InvoiceShape } from "@will/example-warp-server/invoice-shape"

export class InvoiceCollection extends DurableStreamCollection.Service<InvoiceCollection>()("invoices/Invoice", {
  shape: InvoiceShape
}) {}
