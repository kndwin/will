import { PgClient } from "@effect/sql-pg"
import { assert, describe, it } from "@effect/vitest"
import { Deferred, Effect, Layer, Redacted, Schedule, Schema } from "effect"
import { SqlClient } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import * as Command from "../src/feature/command/command.make.ts"
import * as Reaction from "../src/feature/reaction/reaction.make.ts"
import * as Event from "../src/platform/event/event.make.ts"
import { WillMigration } from "../registry/table/effect-sql-postgres/will.migration.ts"
import { Will } from "../src/platform/will/will.service.ts"

const url = process.env["WILL_PG_URL"]

class NoteAddedEvent extends Event.Service<NoteAddedEvent>()("NoteAdded", {
  payload: { noteId: Schema.String, text: Schema.String },
  key: (payload) => payload.noteId
}) {}

class NoteIndexedEvent extends Event.Service<NoteIndexedEvent>()("NoteIndexed", {
  payload: { noteId: Schema.String },
  key: (payload) => payload.noteId
}) {}

class NoteCopiedEvent extends Event.Service<NoteCopiedEvent>()("NoteCopied", {
  payload: { noteId: Schema.String },
  key: (payload) => payload.noteId
}) {}

const CopyNoteCommand = Command.make("CopyNote", {
  payload: { noteIds: Schema.Array(Schema.String) },
  events: [NoteCopiedEvent]
})

const CopyNoteCommandHandler = Layer.succeed(CopyNoteCommand, ({ payload }) =>
  Effect.succeed(payload.noteIds.map((noteId) => NoteCopiedEvent.make({ noteId })))
)

const NoteCopiedEventHandler = NoteCopiedEvent.toLayer(
  Effect.map(
    SqlClient.SqlClient,
    (sql) =>
      ({ payload }) =>
        sql`INSERT INTO will_test_notes (id, text, indexed) VALUES (${payload.noteId}, 'copy', 'no')`
  )
)

const AddNoteCommand = Command.make("AddNote", {
  payload: { noteId: Schema.String, text: Schema.String },
  events: [NoteAddedEvent]
})

class IndexNoteReaction extends Reaction.Service<IndexNoteReaction>()("IndexNote", {
  on: NoteAddedEvent,
  events: [NoteIndexedEvent]
}) {}

const AddNoteCommandHandler = Layer.succeed(AddNoteCommand, ({ payload }) =>
  Effect.succeed([NoteAddedEvent.make(payload)])
)

const NoteAddedEventHandler = NoteAddedEvent.toLayer(({ payload }) =>
  Effect.flatMap(
    SqlClient.SqlClient,
    (sql) => sql`INSERT INTO will_test_notes (id, text, indexed) VALUES (${payload.noteId}, ${payload.text}, 'no')`
  )
)

const NoteIndexedEventHandler = NoteIndexedEvent.toLayer(({ payload }) =>
  Effect.flatMap(
    SqlClient.SqlClient,
    (sql) => sql`UPDATE will_test_notes SET indexed = 'yes' WHERE id = ${payload.noteId}`
  )
)

const IndexNoteReactionHandler = IndexNoteReaction.toLayer(({ cause }) =>
  Effect.succeed([NoteIndexedEvent.make({ noteId: cause.payload.noteId })])
).pipe(IndexNoteReaction.durable({ retry: Schedule.recurs(1) }))

class SlotTakenError extends Schema.TaggedError<SlotTakenError>()("SlotTakenError", {
  slotId: Schema.String
}) {}

class SlotClaimedEvent extends Event.Service<SlotClaimedEvent>()("SlotClaimed", {
  payload: { slotId: Schema.String, by: Schema.String },
  key: (payload) => payload.slotId
}) {}

class ClaimSlotCommand extends Command.Service<ClaimSlotCommand>()("ClaimSlot", {
  payload: { slotId: Schema.String, by: Schema.String },
  events: [SlotClaimedEvent],
  error: SlotTakenError
}) {}

const bothRead = { gate: Deferred.makeUnsafe<void>(), reads: 0 }

const ClaimSlotCommandHandler = ClaimSlotCommand.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const rows = yield* Effect.orDie(sql`SELECT by_who FROM will_test_claims WHERE slot_id = ${payload.slotId}`)
    bothRead.reads += 1
    if (bothRead.reads === 2) {
      yield* Deferred.succeed(bothRead.gate, undefined)
    }
    yield* Deferred.await(bothRead.gate).pipe(Effect.timeoutOption("200 millis"))
    if (rows.length > 0) {
      return yield* new SlotTakenError({ slotId: payload.slotId })
    }
    return [SlotClaimedEvent.make(payload)]
  })
)

const SlotClaimedEventHandler = SlotClaimedEvent.toLayer(({ payload }) =>
  Effect.flatMap(
    SqlClient.SqlClient,
    (sql) => sql`INSERT INTO will_test_claims (slot_id, by_who) VALUES (${payload.slotId}, ${payload.by})`
  )
)

const meeting = { gate: Deferred.makeUnsafe<void>(), arrived: 0 }

const meet = Effect.gen(function* () {
  meeting.arrived += 1
  if (meeting.arrived === 2) {
    yield* Deferred.succeed(meeting.gate, undefined)
  }
  yield* Deferred.await(meeting.gate).pipe(Effect.timeoutOption("200 millis"))
})

class ListClosedError extends Schema.TaggedError<ListClosedError>()("ListClosedError", {
  listId: Schema.String
}) {}

class ItemAddedEvent extends Event.Service<ItemAddedEvent>()("ItemAdded", {
  payload: { itemId: Schema.String, listId: Schema.String },
  key: (payload) => payload.itemId
}) {}

class ItemDoneEvent extends Event.Service<ItemDoneEvent>()("ItemDone", {
  payload: { itemId: Schema.String, listId: Schema.String },
  key: (payload) => payload.itemId
}) {}

class ListClosedEvent extends Event.Service<ListClosedEvent>()("ListClosed", {
  payload: { listId: Schema.String },
  key: (payload) => payload.listId
}) {}

class AddItemCommand extends Command.Service<AddItemCommand>()("AddItem", {
  payload: { itemId: Schema.String, listId: Schema.String, wait: Schema.Boolean },
  events: [ItemAddedEvent],
  error: ListClosedError
}) {}

class FinishItemCommand extends Command.Service<FinishItemCommand>()("FinishItem", {
  payload: { itemId: Schema.String, listId: Schema.String },
  events: [ItemDoneEvent]
}) {}

class CloseListReaction extends Reaction.Service<CloseListReaction>()("CloseList", {
  on: ItemDoneEvent,
  events: [ListClosedEvent]
}) {}

const AddItemCommandHandler = AddItemCommand.toLayer(({ payload }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const closed = yield* Effect.orDie(sql`SELECT id FROM will_test_closed WHERE id = ${payload.listId}`)
    if (payload.wait) {
      yield* meet
    }
    if (closed.length > 0) {
      return yield* new ListClosedError({ listId: payload.listId })
    }
    return [ItemAddedEvent.make({ itemId: payload.itemId, listId: payload.listId })]
  })
)

const FinishItemCommandHandler = FinishItemCommand.toLayer(({ payload }) =>
  Effect.succeed([ItemDoneEvent.make(payload)])
)

const CloseListReactionHandler = CloseListReaction.toLayer(({ cause }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const open = yield* Effect.orDie(
      sql`SELECT id FROM will_test_items WHERE list_id = ${cause.payload.listId} AND status = 'open'`
    )
    yield* meet
    if (open.length > 0) {
      return []
    }
    return [ListClosedEvent.make({ listId: cause.payload.listId })]
  })
)

const ItemAddedEventHandler = ItemAddedEvent.toLayer(({ payload }) =>
  Effect.flatMap(
    SqlClient.SqlClient,
    (sql) =>
      sql`INSERT INTO will_test_items (id, list_id, status) VALUES (${payload.itemId}, ${payload.listId}, 'open')`
  )
)

const ItemDoneEventHandler = ItemDoneEvent.toLayer(({ payload }) =>
  Effect.flatMap(
    SqlClient.SqlClient,
    (sql) => sql`UPDATE will_test_items SET status = 'done' WHERE id = ${payload.itemId}`
  )
)

const ListClosedEventHandler = ListClosedEvent.toLayer(({ payload }) =>
  Effect.flatMap(SqlClient.SqlClient, (sql) => sql`INSERT INTO will_test_closed (id) VALUES (${payload.listId})`)
)

const Tables = Layer.effectDiscard(
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`DROP TABLE IF EXISTS will_test_notes, will_test_claims, will_test_items, will_test_closed, will_reactions, will_events, will_commands`
    yield* WillMigration
    yield* sql`CREATE TABLE will_test_notes (id text PRIMARY KEY, text text NOT NULL, indexed text NOT NULL)`
    yield* sql`CREATE TABLE will_test_claims (slot_id text NOT NULL, by_who text NOT NULL)`
    yield* sql`CREATE TABLE will_test_items (id text PRIMARY KEY, list_id text NOT NULL, status text NOT NULL)`
    yield* sql`CREATE TABLE will_test_closed (id text PRIMARY KEY)`
  })
)

const TestLayer = Will.layer({
  commands: [AddNoteCommand, CopyNoteCommand, ClaimSlotCommand, AddItemCommand, FinishItemCommand],
  reactions: [IndexNoteReaction, CloseListReaction]
}).pipe(
  Layer.provide([
    AddItemCommandHandler,
    FinishItemCommandHandler,
    CloseListReactionHandler,
    ItemAddedEventHandler,
    ItemDoneEventHandler,
    ListClosedEventHandler,
    ClaimSlotCommandHandler,
    SlotClaimedEventHandler,
    AddNoteCommandHandler,
    CopyNoteCommandHandler,
    IndexNoteReactionHandler,
    NoteAddedEventHandler,
    NoteIndexedEventHandler,
    NoteCopiedEventHandler
  ]),
  Layer.provideMerge(Tables),
  Layer.provideMerge(PgClient.layer({ url: Redacted.make(url ?? "") })),
  Layer.provide(WorkflowEngine.layerMemory)
)

describe.skipIf(url === undefined)("Will on Postgres", () => {
  it.live("runs a command, its projection and its durable reaction, and reads the log back", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      // Act
      yield* will.dispatch(AddNoteCommand, { noteId: "note_1", text: "hello" })
      yield* will.idle
      const rows = yield* sql`SELECT id, text, indexed FROM will_test_notes`
      const log = yield* will.log
      // Assert
      assert.deepStrictEqual(rows, [{ id: "note_1", text: "hello", indexed: "yes" }])
      assert.deepStrictEqual(
        [log.commands.length, log.events.map((event) => event.tag), log.reactions.map((reaction) => reaction.status)],
        [1, ["NoteAdded", "NoteIndexed"], ["done"]]
      )
    }).pipe(Effect.provide(TestLayer))
  )

  it.live("runs commands as serializable, so two that read before either writes can't both commit", () =>
    Effect.gen(function* () {
      // Arrange
      bothRead.gate = yield* Deferred.make<void>()
      bothRead.reads = 0
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      // Act
      const exits = yield* Effect.all(
        [
          Effect.exit(will.dispatch(ClaimSlotCommand, { slotId: "slot_1", by: "ana" })),
          Effect.exit(will.dispatch(ClaimSlotCommand, { slotId: "slot_1", by: "bo" }))
        ],
        { concurrency: 2 }
      )
      const claims = yield* sql`SELECT slot_id FROM will_test_claims`
      // Assert
      assert.strictEqual(claims.length, 1)
      assert.deepStrictEqual(exits.map((exit) => exit._tag).toSorted(), ["Failure", "Success"])
    }).pipe(Effect.provide(TestLayer))
  )

  it.live("runs a plain reaction as serializable, so a command can't slip between its read and its write", () =>
    Effect.gen(function* () {
      // Arrange
      meeting.gate = yield* Deferred.make<void>()
      meeting.arrived = 0
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      yield* will.dispatch(AddItemCommand, { itemId: "item_1", listId: "list_1", wait: false })
      // Act
      yield* will.dispatch(FinishItemCommand, { itemId: "item_1", listId: "list_1" })
      const added = yield* Effect.exit(
        will.dispatch(AddItemCommand, { itemId: "item_2", listId: "list_1", wait: true })
      )
      yield* will.idle
      const closed = yield* sql`SELECT id FROM will_test_closed`
      const open = yield* sql`SELECT id FROM will_test_items WHERE status = 'open'`
      // Assert
      assert.strictEqual(meeting.arrived >= 2, true)
      assert.strictEqual(closed.length > 0 && open.length > 0, false)
      assert.strictEqual(added._tag === "Success", open.length === 1)
    }).pipe(Effect.provide(TestLayer))
  )

  it.live("runs a projection that took the SqlClient when its layer was built", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      // Act
      yield* will.dispatch(CopyNoteCommand, { noteIds: ["copy_1", "copy_2"] })
      const rows = yield* sql`SELECT id FROM will_test_notes ORDER BY id`
      // Assert
      assert.deepStrictEqual(rows, [{ id: "copy_1" }, { id: "copy_2" }])
    }).pipe(Effect.provide(TestLayer))
  )

  it.live("rolls that projection back with the rest of the command when a later event fails", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      // Act
      const exit = yield* Effect.exit(will.dispatch(CopyNoteCommand, { noteIds: ["copy_3", "copy_3"] }))
      const rows = yield* sql`SELECT id FROM will_test_notes`
      const log = yield* will.log
      // Assert
      assert.deepStrictEqual([exit._tag, rows, log.commands.length, log.events.length], ["Failure", [], 0, 0])
    }).pipe(Effect.provide(TestLayer))
  )
})
