export const eventCode = `import { Schema } from "effect"
import { EventGroup } from "effect/eventlog"

export const InvoiceEvents = EventGroup.empty
  .add({
    tag: "InvoiceIssued",
    primaryKey: (payload) => payload.invoiceId,
    payload: Schema.Struct({
      invoiceId: Schema.String,
      customer: Schema.String,
      total: Schema.Number
    })
  })
  .add({
    tag: "InvoicePaid",
    primaryKey: (payload) => payload.invoiceId,
    payload: Schema.Struct({ invoiceId: Schema.String, amount: Schema.Number })
  })

export const ReceiptEvents = EventGroup.empty.add({
  tag: "ReceiptSent",
  primaryKey: (payload) => payload.invoiceId,
  payload: Schema.Struct({ invoiceId: Schema.String })
})`

export const commandCode = `import * as Command from "@will/core/command"
import { Schema } from "effect"
import { InvoiceEvents } from "./invoice.event.ts"

export class InvoiceNotOpen extends Schema.TaggedError<InvoiceNotOpen>()("InvoiceNotOpen", {
  invoiceId: Schema.String
}) {}

export const PayInvoiceCommand = Command.make("PayInvoice", {

  // what the caller sends
  payload: { invoiceId: Schema.String },

  // the only events this command may write
  events: InvoiceEvents,

  error: InvoiceNotOpen
})`

export const commandHandlerCode = `import * as CommandHandler from "@will/core/command-handler"
import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import { InvoiceNotOpen, PayInvoiceCommand } from "./invoice.command.ts"

export const PayInvoiceCommandHandler = CommandHandler.make(PayInvoiceCommand, ({ payload, event }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient

    // decide against the tables, which are never behind the log
    const rows = yield* Effect.orDie(sql<{ readonly total: number }>\`
      SELECT total FROM invoices
      WHERE id = \${payload.invoiceId} AND status = 'open'
    \`)
    const invoice = rows[0]
    if (invoice === undefined) {
      return yield* new InvoiceNotOpen({ invoiceId: payload.invoiceId })
    }

    // a command answers with events, never with a write
    return [event("InvoicePaid", { invoiceId: payload.invoiceId, amount: invoice.total })]
  })
)`

export const projectionCode = `import * as Projection from "@will/core/projection"
import { InvoiceEvents, ReceiptEvents } from "./invoice.event.ts"

export const InvoiceProjection = Projection.make(InvoiceEvents, (sql) => ({

  InvoiceIssued: ({ payload }) => sql\`
    INSERT INTO invoices (id, customer, total, status, receipt)
    VALUES (\${payload.invoiceId}, \${payload.customer}, \${payload.total}, 'open', 'none')
  \`,

  InvoicePaid: ({ payload }) => sql\`
    UPDATE invoices SET status = 'paid' WHERE id = \${payload.invoiceId}
  \`
}))

export const ReceiptProjection = Projection.make(ReceiptEvents, (sql) => ({

  ReceiptSent: ({ payload }) => sql\`
    UPDATE invoices SET receipt = 'sent' WHERE id = \${payload.invoiceId}
  \`
}))`

export const reactionCode = `import * as Reaction from "@will/core/reaction"
import { InvoiceEvents, ReceiptEvents } from "./invoice.event.ts"

export const SendReceiptReaction = Reaction.make("SendReceipt", {

  // the event it runs after
  on: [InvoiceEvents, "InvoicePaid"],

  // the only events it may return
  events: ReceiptEvents,

  // run it as a workflow, so a crash resumes it
  durable: true
})`

export const reactionHandlerCode = `import * as ReactionHandler from "@will/core/reaction-handler"
import { Effect } from "effect"
import { Activity } from "effect/workflow"
import { SendReceiptReaction } from "./invoice.reaction.ts"
import { Mailer } from "./mailer.service.ts"

export const SendReceiptReactionHandler = ReactionHandler.make(SendReceiptReaction, ({ cause, event }) =>
  Effect.gen(function* () {
    const mailer = yield* Mailer

    // cause is the InvoicePaid event that set this off
    yield* Activity.make({
      name: "send-receipt-email",
      execute: mailer.sendReceipt(cause.payload.invoiceId)
    })

    return [event("ReceiptSent", { invoiceId: cause.payload.invoiceId })]
  })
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
  "Will is early. @will/core is in the repository and runs the two example apps, but it is not published yet and its API can still change. Events are Effect's own, from effect/eventlog."
