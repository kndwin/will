export const eventCode = `import * as Event from "@will/core/event"
import { Schema } from "effect"

export const InvoiceIssuedEvent = Event.make("InvoiceIssued", {
  payload: { invoiceId: Schema.String, customer: Schema.String, total: Schema.Number },
  key: (payload) => payload.invoiceId
})

export const InvoicePaidEvent = Event.make("InvoicePaid", {
  payload: { invoiceId: Schema.String, amount: Schema.Number },
  key: (payload) => payload.invoiceId
})

export const ReceiptSentEvent = Event.make("ReceiptSent", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
})`

export const commandCode = `import * as Command from "@will/core/command"
import { Schema } from "effect"
import { InvoicePaidEvent } from "./invoice.event.ts"

export class InvoiceNotOpenError extends Schema.TaggedError<InvoiceNotOpenError>()("InvoiceNotOpenError", {
  invoiceId: Schema.String
}) {}

export const PayInvoiceCommand = Command.make("PayInvoice", {

  // what the caller sends
  payload: { invoiceId: Schema.String },

  // the only events this command may write
  events: [InvoicePaidEvent],

  error: InvoiceNotOpenError
})`

export const commandHandlerCode = `import * as CommandHandler from "@will/core/command-handler"
import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import { InvoiceNotOpenError, PayInvoiceCommand } from "./invoice.command.ts"
import { InvoicePaidEvent } from "./invoice.event.ts"

export const PayInvoiceCommandHandler = CommandHandler.make(PayInvoiceCommand, ({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient

    // decide against the tables, which are never behind the log
    const rows = yield* Effect.orDie(sql<{ readonly total: number }>\`
      SELECT total FROM invoices
      WHERE id = \${payload.invoiceId} AND status = 'open'
    \`)
    const invoice = rows[0]
    if (invoice === undefined) {
      return yield* new InvoiceNotOpenError({ invoiceId: payload.invoiceId })
    }

    // a command answers with events, never with a write
    return [InvoicePaidEvent.make({ invoiceId: payload.invoiceId, amount: invoice.total })]
  })
)`

export const projectionCode = `import * as Projection from "@will/core/projection"
import { InvoiceIssuedEvent, InvoicePaidEvent, ReceiptSentEvent } from "./invoice.event.ts"

export const InvoiceProjection = Projection.make([InvoiceIssuedEvent, InvoicePaidEvent], (sql) => ({

  InvoiceIssued: ({ payload }) => sql\`
    INSERT INTO invoices (id, customer, total, status, receipt)
    VALUES (\${payload.invoiceId}, \${payload.customer}, \${payload.total}, 'open', 'none')
  \`,

  InvoicePaid: ({ payload }) => sql\`
    UPDATE invoices SET status = 'paid' WHERE id = \${payload.invoiceId}
  \`
}))

export const ReceiptProjection = Projection.make([ReceiptSentEvent], (sql) => ({

  ReceiptSent: ({ payload }) => sql\`
    UPDATE invoices SET receipt = 'sent' WHERE id = \${payload.invoiceId}
  \`
}))`

export const reactionCode = `import * as Reaction from "@will/core/reaction"
import { InvoicePaidEvent, ReceiptSentEvent } from "./invoice.event.ts"

export const SendReceiptReaction = Reaction.make("SendReceipt", {

  // the event it runs after
  on: InvoicePaidEvent,

  // the only events it may return
  events: [ReceiptSentEvent]
})`

export const reactionHandlerCode = `import * as Durable from "@will/core/durable"
import * as ReactionHandler from "@will/core/reaction-handler"
import { Effect, Schedule } from "effect"
import { ReceiptSentEvent } from "./invoice.event.ts"
import { SendReceiptReaction } from "./invoice.reaction.ts"
import { Mailer } from "./mailer.service.ts"

export const SendReceiptReactionHandler = ReactionHandler.make(SendReceiptReaction, ({ cause }) =>
  Effect.gen(function* () {
    const mailer = yield* Mailer

    // cause is the InvoicePaid event that set this off
    yield* mailer.sendReceipt(cause.payload.invoiceId)

    return [ReceiptSentEvent.make({ invoiceId: cause.payload.invoiceId })]
  })
).pipe(
  // durable: run once per event, and retried on this schedule when it fails
  Durable.make({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) })
)`

export const moduleCode = `import * as Module from "@will/core/module"
import { PayInvoiceCommandHandler } from "./invoice.command-handler.ts"
import { InvoiceProjection, ReceiptProjection } from "./invoice.projection.ts"
import { SendReceiptReactionHandler } from "./invoice.reaction-handler.ts"

export const InvoiceModule = Module.make("invoice", {
  commands: [PayInvoiceCommandHandler],
  projections: [InvoiceProjection, ReceiptProjection],
  reactions: [SendReceiptReactionHandler]
})`

export const runCode = `import { Will } from "@will/core/will"
import { Effect } from "effect"
import { PayInvoiceCommand } from "./invoice.command.ts"
import { InvoiceModule } from "./invoice.module.ts"

// needs a SqlClient, and a WorkflowEngine for the durable reaction
export const WillLive = Will.layer([InvoiceModule])

export const pay = Effect.gen(function* () {
  const will = yield* Will

  // one transaction: the command row, its events and their projections
  yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_1" })
})`

export const callStackCode = `PayInvoice                       command
└─ InvoicePaid                   event     → invoices
   └─ SendReceipt                reaction  durable
      └─ ReceiptSent             event     → invoices`

export const statusText =
  "Will is early. @will/core is in the repository and runs the two example apps, but it is not published yet and its API can still change. Events are Will's own: a tag, a payload and a key."

export const addTableCode = `# an effect/sql migration, in src/platform/will/will.migration.ts
will add table

# effect-qb tables and the migration that creates them
will add table --with effect-qb --database postgres

# appended to reylo/schema.sql, for reylo migrate
will add table --with reylo`
