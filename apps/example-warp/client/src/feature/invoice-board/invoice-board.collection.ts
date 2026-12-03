import * as DurableStreamCollection from "@warp/client/durable-stream-collection"
import { InvoiceShape } from "@will/example-warp-server/invoice-shape"
import { CommandShape, EventShape, ReactionShape } from "@will/example-warp-server/log-shape"

export class InvoiceCollection extends DurableStreamCollection.Service<InvoiceCollection>()("invoices/Invoice", {
  shape: InvoiceShape
}) {}

export class CommandCollection extends DurableStreamCollection.Service<CommandCollection>()("invoices/Command", {
  shape: CommandShape
}) {}

export class EventCollection extends DurableStreamCollection.Service<EventCollection>()("invoices/Event", {
  shape: EventShape
}) {}

export class ReactionCollection extends DurableStreamCollection.Service<ReactionCollection>()("invoices/Reaction", {
  shape: ReactionShape
}) {}
