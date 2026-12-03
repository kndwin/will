import { Subscription } from "@effect/ui"
import * as CollectionQuery from "@warp/client/collection-query"
import { Effect, Stream } from "effect"
import { RowsCollectionQuery } from "./invoice-board.collection-query.ts"
import {
  CommandCollection,
  EventCollection,
  InvoiceCollection,
  ReactionCollection
} from "./invoice-board.collection.ts"
import type { InvoiceBoardDef } from "./invoice-board.component.ts"
import { InvoiceBoardMessageSchema } from "./invoice-board.schema.ts"

export const subscriptions = (def: typeof InvoiceBoardDef) =>
  def.subscriptions(() => [
    Subscription.make(
      "invoices",
      Stream.unwrap(
        Effect.map(InvoiceCollection, (rows) => RowsCollectionQuery({ rows }).pipe(CollectionQuery.stream))
      ).pipe(Stream.map(({ status, rows }) => InvoiceBoardMessageSchema.SyncedInvoices({ status, rows })))
    ),
    Subscription.make(
      "commands",
      Stream.unwrap(
        Effect.map(CommandCollection, (rows) => RowsCollectionQuery({ rows }).pipe(CollectionQuery.stream))
      ).pipe(Stream.map(({ rows }) => InvoiceBoardMessageSchema.SyncedCommands({ rows })))
    ),
    Subscription.make(
      "events",
      Stream.unwrap(
        Effect.map(EventCollection, (rows) => RowsCollectionQuery({ rows }).pipe(CollectionQuery.stream))
      ).pipe(Stream.map(({ rows }) => InvoiceBoardMessageSchema.SyncedEvents({ rows })))
    ),
    Subscription.make(
      "reactions",
      Stream.unwrap(
        Effect.map(ReactionCollection, (rows) => RowsCollectionQuery({ rows }).pipe(CollectionQuery.stream))
      ).pipe(Stream.map(({ rows }) => InvoiceBoardMessageSchema.SyncedReactions({ rows })))
    )
  ])
