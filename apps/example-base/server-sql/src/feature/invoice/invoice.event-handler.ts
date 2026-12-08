import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import {
  InvoiceIssuedEvent,
  InvoicePaidEvent,
  ReceiptFailedEvent,
  ReceiptSentEvent
} from "@will/example-base-shared/invoice-event"

export const InvoiceIssuedEventHandler = InvoiceIssuedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`
      INSERT INTO invoices (id, customer, total, status, receipt)
      VALUES (${payload.invoiceId}, ${payload.customer}, ${payload.total}, 'open', 'none')`
  })
)

export const InvoicePaidEventHandler = InvoicePaidEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`UPDATE invoices SET status = 'paid' WHERE id = ${payload.invoiceId}`
  })
)

export const ReceiptSentEventHandler = ReceiptSentEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`UPDATE invoices SET receipt = 'sent' WHERE id = ${payload.invoiceId}`
  })
)

export const ReceiptFailedEventHandler = ReceiptFailedEvent.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`UPDATE invoices SET receipt = 'failed' WHERE id = ${payload.invoiceId}`
  })
)
