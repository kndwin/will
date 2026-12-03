export const eventCode = `import { Schema } from "effect"
import { EventGroup } from "effect/eventlog"

export const InvoiceEvents = EventGroup.empty
  .add({
    tag: "InvoiceIssued",
    primaryKey: (payload) => payload.invoiceId,
    payload: Schema.Struct({
      invoiceId: Schema.String,
      customerId: Schema.String,
      total: Schema.Number
    })
  })
  .add({
    tag: "InvoicePaid",
    primaryKey: (payload) => payload.invoiceId,
    payload: Schema.Struct({ invoiceId: Schema.String, amount: Schema.Number })
  })`

export const commandCode = `import * as Command from "@will/core/command"
import { Effect, Schema } from "effect"
import { SqlClient } from "effect/sql"
import { InvoiceEvents } from "./invoice.event.ts"

export class InvoiceNotOpen extends Schema.TaggedError<InvoiceNotOpen>()("InvoiceNotOpen", {
  invoiceId: Schema.String
}) {}

export const PayInvoice = Command.make("PayInvoice", {

  // what the caller sends
  payload: { invoiceId: Schema.String },

  // the only events this command may write
  events: InvoiceEvents,

  error: InvoiceNotOpen
})

export const PayInvoiceHandler = Command.handler(PayInvoice, ({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient

    // decide against the tables, which are never behind the log
    const [invoice] = yield* sql\`
      SELECT total FROM invoices
      WHERE id = \${payload.invoiceId} AND status = 'open'
    \`
    if (invoice === undefined) {
      return yield* new InvoiceNotOpen({ invoiceId: payload.invoiceId })
    }

    // a command answers with events, never with a write
    return [{ _tag: "InvoicePaid", payload: { invoiceId: payload.invoiceId, amount: invoice.total } }]
  })
)`

export const projectionCode = `import * as Projection from "@will/core/projection"
import { InvoiceEvents } from "./invoice.event.ts"

export const InvoiceProjection = Projection.make(InvoiceEvents, (sql) => ({

  InvoiceIssued: ({ payload }) => sql\`
    INSERT INTO invoices (id, customer_id, total, status)
    VALUES (\${payload.invoiceId}, \${payload.customerId}, \${payload.total}, 'open')
  \`,

  InvoicePaid: ({ payload }) => sql\`
    UPDATE invoices SET status = 'paid' WHERE id = \${payload.invoiceId}
  \`
}))`

export const reactionCode = `import * as Reaction from "@will/core/reaction"
import { Effect } from "effect"
import { Activity } from "effect/workflow"
import { InvoiceEvents } from "./invoice.event.ts"
import { ReceiptEvents } from "./receipt.event.ts"
import { Mailer } from "./mailer.service.ts"

export const SendReceipt = Reaction.make("SendReceipt", {

  // the event it runs after
  on: [InvoiceEvents, "InvoicePaid"],

  // the only events it may return
  events: ReceiptEvents,

  // run it as a workflow, so a crash resumes it
  durable: true
})

export const SendReceiptHandler = Reaction.handler(SendReceipt, ({ event }) =>
  Effect.gen(function* () {
    const mailer = yield* Mailer

    yield* Activity.make({
      name: "send-receipt-email",
      execute: mailer.sendReceipt(event.payload.invoiceId)
    })

    return [{ _tag: "ReceiptSent", payload: { invoiceId: event.payload.invoiceId } }]
  })
)`

export const moduleCode = `import * as Module from "@will/core/module"
import { PayInvoice, PayInvoiceHandler } from "./invoice.command.ts"
import { InvoiceEvents } from "./invoice.event.ts"
import { InvoiceProjection } from "./invoice.projection.ts"
import { SendReceipt, SendReceiptHandler } from "./invoice.reaction.ts"

export const InvoiceModule = Module.make("invoice", {
  events: InvoiceEvents,
  commands: [[PayInvoice, PayInvoiceHandler]],
  projections: [InvoiceProjection],
  reactions: [[SendReceipt, SendReceiptHandler]]
})`

export const callStackCode = `PayInvoice                       command
└─ InvoicePaid                   event     → invoices
   └─ SendReceipt                reaction  durable
      └─ ReceiptSent             event     → receipts`

export const statusText =
  "Will is a design, not a package yet. Nothing is published, and the code on these pages is the API as it is meant to read, which can still change. Events are the real thing: they are Effect's own, from effect/eventlog."
