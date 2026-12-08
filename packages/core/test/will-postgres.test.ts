import { PgClient } from "@effect/sql-pg"
import { assert, describe, it } from "@effect/vitest"
import { Effect, Layer, Redacted, Schedule, Schema } from "effect"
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

const Tables = Layer.effectDiscard(
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`DROP TABLE IF EXISTS will_test_notes, will_reactions, will_events, will_commands`
    yield* WillMigration
    yield* sql`CREATE TABLE will_test_notes (id text PRIMARY KEY, text text NOT NULL, indexed text NOT NULL)`
  })
)

const TestLayer = Will.layer({ commands: [AddNoteCommand, CopyNoteCommand], reactions: [IndexNoteReaction] }).pipe(
  Layer.provide([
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
