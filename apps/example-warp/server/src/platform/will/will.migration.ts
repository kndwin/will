import { Effect } from "effect"
import { SqlClient } from "effect/sql"

export const WillMigration = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient
  yield* sql`
    CREATE TABLE will_commands (
      id text PRIMARY KEY NOT NULL,
      tag text NOT NULL,
      payload text NOT NULL,
      "createdAt" integer NOT NULL
    )`
  yield* sql`
    CREATE TABLE will_events (
      id text PRIMARY KEY NOT NULL,
      tag text NOT NULL,
      key text NOT NULL,
      payload text NOT NULL,
      "commandId" text NOT NULL REFERENCES will_commands (id),
      "reactionId" text,
      "createdAt" integer NOT NULL
    )`
  yield* sql`
    CREATE TABLE will_reactions (
      id text PRIMARY KEY NOT NULL,
      tag text NOT NULL,
      "eventId" text NOT NULL REFERENCES will_events (id),
      "commandId" text NOT NULL REFERENCES will_commands (id),
      status text NOT NULL,
      error text,
      "createdAt" integer NOT NULL,
      UNIQUE (tag, "eventId")
    )`
})
