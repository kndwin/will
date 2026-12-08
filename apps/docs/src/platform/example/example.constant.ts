import type { BlockSchema } from "../content/content.schema.ts"

export const eventCode = `import * as Event from "@will/core/event"
import { Schema } from "effect"

// a class, like a command and a reaction: its handler is a Layer
export class InvoiceIssuedEvent extends Event.Service<InvoiceIssuedEvent>()("InvoiceIssued", {
  payload: { invoiceId: Schema.String, customer: Schema.String, total: Schema.Number },
  key: (payload) => payload.invoiceId
}) {}

export class InvoicePaidEvent extends Event.Service<InvoicePaidEvent>()("InvoicePaid", {
  payload: { invoiceId: Schema.String, amount: Schema.Number },
  key: (payload) => payload.invoiceId
}) {}

export class ReceiptSentEvent extends Event.Service<ReceiptSentEvent>()("ReceiptSent", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
}) {}

export class ReceiptFailedEvent extends Event.Service<ReceiptFailedEvent>()("ReceiptFailed", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
}) {}

export class InvoiceClosedEvent extends Event.Service<InvoiceClosedEvent>()("InvoiceClosed", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
}) {}

export class InvoiceFlaggedEvent extends Event.Service<InvoiceFlaggedEvent>()("InvoiceFlagged", {
  payload: { invoiceId: Schema.String },
  key: (payload) => payload.invoiceId
}) {}`

export const commandCode = `import * as Command from "@will/core/command"
import { Schema } from "effect"
import { InvoicePaidEvent } from "./invoice.event.ts"

export class InvoiceNotOpenError extends Schema.TaggedError<InvoiceNotOpenError>()("InvoiceNotOpenError", {
  invoiceId: Schema.String
}) {}

// a class, so its handler can be given as a Layer
export class PayInvoiceCommand extends Command.Service<PayInvoiceCommand>()("PayInvoice", {

  // what the caller sends
  payload: { invoiceId: Schema.String },

  // the only events this command may write
  events: [InvoicePaidEvent],

  error: InvoiceNotOpenError
}) {}`

export const commandHandlerCode = `import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import { InvoiceNotOpenError, PayInvoiceCommand } from "./invoice.command.ts"
import { InvoicePaidEvent } from "./invoice.event.ts"

// the handler is a Layer for the command: Will.layer won't build without it
export const PayInvoiceCommandHandler = PayInvoiceCommand.toLayer(({ payload }) =>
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

export const eventHandlerCode = `import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import {
  InvoiceClosedEvent,
  InvoiceFlaggedEvent,
  InvoiceIssuedEvent,
  InvoicePaidEvent,
  ReceiptFailedEvent,
  ReceiptSentEvent
} from "./invoice.event.ts"

// the handler is a Layer for the event: Will.layer won't build without it
// it projects the event to tables, in the transaction that appends it
export const InvoiceIssuedEventHandler = InvoiceIssuedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql\`
      INSERT INTO invoices (id, customer, total, status, receipt)
      VALUES (\${payload.invoiceId}, \${payload.customer}, \${payload.total}, 'open', 'none')
    \`
  })
)

export const InvoicePaidEventHandler = InvoicePaidEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql\`
      UPDATE invoices SET status = 'paid' WHERE id = \${payload.invoiceId}
    \`
  })
)

export const ReceiptSentEventHandler = ReceiptSentEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql\`
      UPDATE invoices SET receipt = 'sent' WHERE id = \${payload.invoiceId}
    \`
  })
)

export const ReceiptFailedEventHandler = ReceiptFailedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql\`
      UPDATE invoices SET receipt = 'failed' WHERE id = \${payload.invoiceId}
    \`
  })
)

export const InvoiceClosedEventHandler = InvoiceClosedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql\`
      UPDATE invoices SET status = 'closed' WHERE id = \${payload.invoiceId}
    \`
  })
)

export const InvoiceFlaggedEventHandler = InvoiceFlaggedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql\`
      UPDATE invoices SET status = 'flagged' WHERE id = \${payload.invoiceId}
    \`
  })
)`

export const reactionCode = `import * as Reaction from "@will/core/reaction"
import {
  InvoiceClosedEvent,
  InvoiceFlaggedEvent,
  InvoicePaidEvent,
  ReceiptFailedEvent,
  ReceiptSentEvent
} from "./invoice.event.ts"

export class SendReceiptReaction extends Reaction.Service<SendReceiptReaction>()("SendReceipt", {

  // the event it runs after
  on: InvoicePaidEvent,

  // the only events it may return: one for each way it can end
  events: [ReceiptSentEvent, ReceiptFailedEvent]
}) {}

// a reaction's events set off the next reactions
export class CloseInvoiceReaction extends Reaction.Service<CloseInvoiceReaction>()("CloseInvoice", {
  on: ReceiptSentEvent,
  events: [InvoiceClosedEvent]
}) {}

export class FlagInvoiceReaction extends Reaction.Service<FlagInvoiceReaction>()("FlagInvoice", {
  on: ReceiptFailedEvent,
  events: [InvoiceFlaggedEvent]
}) {}`

export const reactionHandlerCode = `import { Effect, Schedule } from "effect"
import {
  InvoiceClosedEvent,
  InvoiceFlaggedEvent,
  ReceiptFailedEvent,
  ReceiptSentEvent
} from "./invoice.event.ts"
import { CloseInvoiceReaction, FlagInvoiceReaction, SendReceiptReaction } from "./invoice.reaction.ts"
import { Mailer } from "./mailer.service.ts"

export const SendReceiptReactionHandler = SendReceiptReaction.toLayer(
  Effect.gen(function* () {

    // what the handler needs is taken when the layer is built
    const mailer = yield* Mailer

    // cause is the InvoicePaid event that set this off
    return ({ cause }) =>
      Effect.gen(function* () {
        const invoiceId = cause.payload.invoiceId

        // if the mailer is down this fails, and the run is retried
        const delivered = yield* mailer.sendReceipt(invoiceId)

        // a receipt that bounced is an outcome, so it is an event too
        if (!delivered) {
          return [ReceiptFailedEvent.make({ invoiceId })]
        }
        return [ReceiptSentEvent.make({ invoiceId })]
      })
  })
).pipe(

  // durable: run once per event, and retried on this schedule when it fails
  SendReceiptReaction.durable({
    retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 }))
  })
)

export const CloseInvoiceReactionHandler = CloseInvoiceReaction.toLayer(({ cause }) =>
  Effect.succeed([InvoiceClosedEvent.make({ invoiceId: cause.payload.invoiceId })])
)

export const FlagInvoiceReactionHandler = FlagInvoiceReaction.toLayer(({ cause }) =>
  Effect.succeed([InvoiceFlaggedEvent.make({ invoiceId: cause.payload.invoiceId })])
)`

export const runCode = `import { Will } from "@will/core/will"
import { Effect, Layer } from "effect"
import { PayInvoiceCommandHandler } from "./invoice.command-handler.ts"
import { PayInvoiceCommand } from "./invoice.command.ts"
import {
  InvoiceClosedEventHandler,
  InvoiceFlaggedEventHandler,
  InvoicePaidEventHandler,
  ReceiptFailedEventHandler,
  ReceiptSentEventHandler
} from "./invoice.event-handler.ts"
import {
  CloseInvoiceReactionHandler,
  FlagInvoiceReactionHandler,
  SendReceiptReactionHandler
} from "./invoice.reaction-handler.ts"
import { CloseInvoiceReaction, FlagInvoiceReaction, SendReceiptReaction } from "./invoice.reaction.ts"

// declarations only: the commands and reactions Will runs
export const WillLive = Will.layer({
  commands: [PayInvoiceCommand],
  reactions: [SendReceiptReaction, CloseInvoiceReaction, FlagInvoiceReaction]
}).pipe(

  // a handler, or the handler of an event they can write, left out is a type error here
  // still needs a SqlClient, and a WorkflowEngine for the durable reaction
  Layer.provide([
    PayInvoiceCommandHandler,
    SendReceiptReactionHandler,
    CloseInvoiceReactionHandler,
    FlagInvoiceReactionHandler,
    InvoicePaidEventHandler,
    ReceiptSentEventHandler,
    ReceiptFailedEventHandler,
    InvoiceClosedEventHandler,
    InvoiceFlaggedEventHandler
  ])
)

export const pay = Effect.gen(function* () {
  const will = yield* Will

  // one transaction: the command row, its events and their projections
  yield* will.dispatch(PayInvoiceCommand, { invoiceId: "inv_1" })
})`

export const callStackCode = `PayInvoice                          command
└─ InvoicePaid                      event     → invoices
   └─ SendReceipt                   reaction
      ├─ ReceiptSent                event     → invoices
      │  └─ CloseInvoice            reaction
      │     └─ InvoiceClosed        event     → invoices
      └─ ReceiptFailed              event     → invoices
         └─ FlagInvoice             reaction
            └─ InvoiceFlagged       event     → invoices`

export const issueStackCode = `IssueInvoice                        command
└─ InvoiceIssued                    event     → invoices`

export const paidStackCode = `InvoicePaid                         event     → invoices
└─ SendReceipt                      reaction
   ├─ ReceiptSent                   event     → invoices
   │  └─ CloseInvoice               reaction
   │     └─ InvoiceClosed           event     → invoices
   └─ ReceiptFailed                 event     → invoices
      └─ FlagInvoice                reaction
         └─ InvoiceFlagged          event     → invoices`

export const sentStackCode = `ReceiptSent                         event     → invoices
└─ CloseInvoice                     reaction
   └─ InvoiceClosed                 event     → invoices`

export const failedStackCode = `ReceiptFailed                       event     → invoices
└─ FlagInvoice                      reaction
   └─ InvoiceFlagged                event     → invoices`

export const commandStacks: typeof BlockSchema.Type = {
  _tag: "Files",
  files: [
    { name: "PayInvoice", code: callStackCode, language: "plain" },
    { name: "IssueInvoice", code: issueStackCode, language: "plain" }
  ]
}

export const eventStacks: typeof BlockSchema.Type = {
  _tag: "Files",
  files: [
    { name: "InvoicePaid", code: paidStackCode, language: "plain" },
    { name: "ReceiptSent", code: sentStackCode, language: "plain" },
    { name: "ReceiptFailed", code: failedStackCode, language: "plain" }
  ]
}

export const stacksCode = `import { getDeclaredStacks, getEventStack, getStackText } from "@will/core/call-stack"
import { Will } from "@will/core/will"

const graph = Will.makeGraph({
  commands: [IssueInvoiceCommand, PayInvoiceCommand],
  reactions: [SendReceiptReaction, CloseInvoiceReaction, FlagInvoiceReaction]
})

// one stack per command, in the order they were listed
const commands = getDeclaredStacks({ graph }).map((lines) => getStackText({ lines }))

// or start from an event: what follows once it is written
const failed = getStackText({ lines: getEventStack({ graph, tag: "ReceiptFailed" }) })`

export const statusText =
  "Will is early. @will/core is in the repository and runs the two example apps, but it is not published yet and its API can still change. Events are Will's own: a tag, a payload and a key."

export const addTableCode = `# an effect/sql migration, in src/platform/will/will.migration.ts
will add table

# effect-qb tables and the migration that creates them
will add table --with effect-qb --database postgres

# appended to reylo/schema.sql, for reylo migrate
will add table --with reylo`
