import { Column, Table } from "effect-qb"

export const WillCommandTable = Table.make("will_commands", {
  id: Column.text().pipe(Column.primaryKey),
  tag: Column.text(),
  payload: Column.text(),
  createdAt: Column.bigint()
})

export const WillEventTable = Table.make("will_events", {
  id: Column.text().pipe(Column.primaryKey),
  tag: Column.text(),
  key: Column.text(),
  payload: Column.text(),
  commandId: Column.text().pipe(Column.references(() => WillCommandTable.id)),
  reactionId: Column.text().pipe(Column.nullable),
  createdAt: Column.bigint()
})

export const WillReactionTable = Table.make("will_reactions", {
  id: Column.text().pipe(Column.primaryKey),
  tag: Column.text(),
  eventId: Column.text().pipe(Column.references(() => WillEventTable.id)),
  commandId: Column.text().pipe(Column.references(() => WillCommandTable.id)),
  status: Column.text(),
  error: Column.text().pipe(Column.nullable),
  createdAt: Column.bigint()
}).pipe(Table.unique((table) => [table.tag, table.eventId]))
