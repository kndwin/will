import { PgClient } from "@effect/sql-pg"
import { assert, describe, it } from "@effect/vitest"
import { Effect, Layer, Redacted, Schedule, Schema } from "effect"
import { SqlClient } from "effect/sql"
import { WorkflowEngine } from "effect/workflow"
import * as CommandHandler from "../src/feature/command/command-handler.make.ts"
import * as Command from "../src/feature/command/command.make.ts"
import * as Projection from "../src/feature/projection/projection.make.ts"
import * as Durable from "../src/feature/reaction/durable.make.ts"
import * as ReactionHandler from "../src/feature/reaction/reaction-handler.make.ts"
import * as Reaction from "../src/feature/reaction/reaction.make.ts"
import * as Event from "../src/platform/event/event.make.ts"
import { WillMigration } from "../registry/table/effect-sql-postgres/will.migration.ts"
import * as Module from "../src/platform/module/module.make.ts"
import { Will } from "../src/platform/will/will.service.ts"

const url = process.env["WILL_PG_URL"]

const NoteAddedEvent = Event.make("NoteAdded", {
  payload: { noteId: Schema.String, text: Schema.String },
  key: (payload) => payload.noteId
})

const NoteIndexedEvent = Event.make("NoteIndexed", {
  payload: { noteId: Schema.String },
  key: (payload) => payload.noteId
})

const AddNoteCommand = Command.make("AddNote", {
  payload: { noteId: Schema.String, text: Schema.String },
  events: [NoteAddedEvent]
})

const AddNoteCommandHandler = CommandHandler.make(AddNoteCommand, ({ payload }) =>
  Effect.succeed([NoteAddedEvent.make(payload)])
)

const NoteProjection = Projection.make([NoteAddedEvent, NoteIndexedEvent], (sql) => ({
  NoteAdded: ({ payload }) =>
    sql`INSERT INTO will_test_notes (id, text, indexed) VALUES (${payload.noteId}, ${payload.text}, 'no')`,
  NoteIndexed: ({ payload }) => sql`UPDATE will_test_notes SET indexed = 'yes' WHERE id = ${payload.noteId}`
}))

const IndexNoteReaction = Reaction.make("IndexNote", { on: NoteAddedEvent, events: [NoteIndexedEvent] })

const IndexNoteReactionHandler = ReactionHandler.make(IndexNoteReaction, ({ cause }) =>
  Effect.succeed([NoteIndexedEvent.make({ noteId: cause.payload.noteId })])
).pipe(Durable.make({ retry: Schedule.recurs(1) }))

const NoteModule = Module.make("note", {
  commands: [AddNoteCommandHandler],
  projections: [NoteProjection],
  reactions: [IndexNoteReactionHandler]
})

const Tables = Layer.effectDiscard(
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    yield* sql`DROP TABLE IF EXISTS will_test_notes, will_reactions, will_events, will_commands`
    yield* WillMigration
    yield* sql`CREATE TABLE will_test_notes (id text PRIMARY KEY, text text NOT NULL, indexed text NOT NULL)`
  })
)

const TestLayer = Will.layer([NoteModule]).pipe(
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
})
