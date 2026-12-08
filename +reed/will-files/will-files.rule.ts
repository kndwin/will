import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { CommandHandlerFileKind } from "./command-handler.rule-file-kind.ts"
import { EventHandlerFileKind } from "./event-handler.rule-file-kind.ts"
import { EventFileKind } from "./event.rule-file-kind.ts"
import { QueryFileKind } from "./query.rule-file-kind.ts"
import { ReactionHandlerFileKind } from "./reaction-handler.rule-file-kind.ts"
import { ReactionFileKind } from "./reaction.rule-file-kind.ts"

export const WillFilesRule = Rule.make({
  id: "will-files",
  description: RuleDescription.make({
    title: "Will files",
    category: "Server",
    summary:
      "A Will module is written as one file per part: its events and their handlers, its commands and their handlers, and its reactions and their handlers. It takes the place of a repository and a service.",
    table: {
      head: ["file", "what it holds", "exports"],
      rows: [
        ["`*.event.ts`", "an `Event.Service` class: a fact, with its payload and key", "`…Event`"],
        [
          "`*.event-handler.ts`",
          "a Layer for an event: the projection, the SQL it runs against tables",
          "`…EventHandler`"
        ],
        [
          "`*.command.ts`",
          "a `Command.Service` class: a request, its payload and the events it may write",
          "`…Command`"
        ],
        ["`*.command-handler.ts`", "a Layer for a command: reads tables, decides, returns events", "`…CommandHandler`"],
        ["`*.query.ts`", "an Effect that reads tables and writes nothing", "`…Query`"],
        [
          "`*.reaction.ts`",
          "a `Reaction.Service` class: the event it runs after and the events it may return",
          "`…Reaction`"
        ],
        ["`*.reaction-handler.ts`", "a Layer for a reaction: side effects, then new events", "`…ReactionHandler`"]
      ]
    },
    points: [
      "An event, a command and a reaction are service classes, declared apart from their handlers, so a client can import the declaration without the server code behind it.",
      "A handler is a Layer for its class: `PayInvoiceCommand.toLayer(…)`, `Layer.succeed(PayInvoiceCommand, …)` or `Layer.effect(…)` when it needs other services. `Will.layer({ commands, reactions })` takes the classes and requires each handler, and an event handler for every event they can write, so a missing one is a type error.",
      "Durability belongs to the reaction's handler layer, not the reaction: pipe the layer through `SendReceiptReaction.durable({ retry })`.",
      "A command handler never writes a table and an event handler never does anything else: it projects its event to tables, in the transaction that appends it. Side effects go in a reaction handler.",
      "Will owns the writes: commands and events. A read is a `*.query.ts` over the tables, or a Warp shape, and never goes through Will.",
      "A `*.command.ts` is also where effect-ui's Commands live (`component-parts`): both are named `…Command`.",
      "They are data modules, so `pure-files` applies: nothing runs at import time."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/server/src/feature/note/note.event.ts",
        code: `
          import * as Event from "@will/core/event"
          import { Schema } from "effect"

          export class NoteAddedEvent extends Event.Service<NoteAddedEvent>()("NoteAdded", {
            payload: { id: Schema.String },
            key: (payload) => payload.id
          }) {}
        `
      }),
      RuleExample.make({
        file: "apps/x/server/src/feature/note/note.event-handler.ts",
        code: `
          import { Effect } from "effect"
          import { SqlClient } from "effect/unstable/sql"
          import { NoteAddedEvent } from "./note.event.ts"

          export const NoteAddedEventHandler = NoteAddedEvent.toLayer(({ payload }) =>
            Effect.gen(function* () {
              const sql = yield* SqlClient.SqlClient
              yield* sql\`INSERT INTO notes (id) VALUES (\${payload.id})\`
            })
          )
        `
      })
    ]
  }),
  fileKinds: [
    EventFileKind,
    EventHandlerFileKind,
    CommandHandlerFileKind,
    QueryFileKind,
    ReactionFileKind,
    ReactionHandlerFileKind
  ]
})
