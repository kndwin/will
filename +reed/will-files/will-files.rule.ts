import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { CommandLayerLiveFileKind } from "./command-layer-live.rule-file-kind.ts"
import { CommandMakeFileKind } from "./command-make.rule-file-kind.ts"
import { EventLayerLiveFileKind } from "./event-layer-live.rule-file-kind.ts"
import { EventMakeFileKind } from "./event-make.rule-file-kind.ts"
import { QueryFileKind } from "./query.rule-file-kind.ts"
import { ReactionLayerLiveFileKind } from "./reaction-layer-live.rule-file-kind.ts"
import { ReactionMakeFileKind } from "./reaction-make.rule-file-kind.ts"

export const WillFilesRule = Rule.make({
  id: "will-files",
  description: RuleDescription.make({
    title: "Will files",
    category: "Server",
    summary:
      "A Will module is written as one file per part: a `.make.ts` declares an event, a command or a reaction (the interface), and a `.layer.live.ts` is the Layer that implements it. It takes the place of a repository and a service.",
    table: {
      head: ["file", "what it holds", "exports"],
      rows: [
        ["`*.event.make.ts`", "an `Event.Service` class: a fact, with its payload and key", "`…Event`"],
        [
          "`*.event.layer.live.ts`",
          "a Layer for an event: the projection, the SQL it runs against tables",
          "`…EventHandler`"
        ],
        [
          "`*.command.make.ts`",
          "a `Command.Service` class: a request, its payload and the events it may write",
          "`…Command`"
        ],
        [
          "`*.command.layer.live.ts`",
          "a Layer for a command: reads tables, decides, returns events",
          "`…CommandHandler`"
        ],
        ["`*.query.ts`", "an Effect that reads tables and writes nothing", "`…Query`"],
        [
          "`*.reaction.make.ts`",
          "a `Reaction.Service` class: the event it runs after and the events it may return",
          "`…Reaction`"
        ],
        ["`*.reaction.layer.live.ts`", "a Layer for a reaction: side effects, then new events", "`…ReactionHandler`"]
      ]
    },
    points: [
      "An event, a command and a reaction are service classes, declared apart from their handlers, so a client can import the declaration without the server code behind it.",
      "A handler is a Layer for its class: `PayInvoiceCommand.toLayer(…)`, `Layer.succeed(PayInvoiceCommand, …)` or `Layer.effect(…)` when it needs other services. `Will.layer({ commands, reactions })` takes the classes and requires each handler, and an event handler for every event they can write, so a missing one is a type error.",
      "Durability belongs to the reaction's handler layer, not the reaction: pipe the layer through `SendReceiptReaction.durable({ retry })`.",
      "A command handler never writes a table and an event handler never does anything else: it projects its event to tables, in the transaction that appends it. Side effects go in a reaction handler.",
      "Will owns the writes: commands and events. A read is a `*.query.ts` over the tables, or a Warp shape, and never goes through Will.",
      "A `*.command.make.ts` holds Will's commands; a client's `*.command.ts` holds effect-ui's Commands (`component-parts`). Both are named `…Command`.",
      "`live` names the Layer that runs in production, so a test Layer for the same class can sit beside it.",
      "They are data modules, so `pure-files` applies: nothing runs at import time."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/server/src/feature/note/note.event.make.ts",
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
        file: "apps/x/server/src/feature/note/note.event.layer.live.ts",
        code: `
          import { Effect } from "effect"
          import { SqlClient } from "effect/unstable/sql"
          import { NoteAddedEvent } from "./note.event.make.ts"

          export const NoteAddedEventHandler = NoteAddedEvent.toLayer(
            Effect.map(SqlClient.SqlClient, (sql) => ({ payload }) => sql\`INSERT INTO notes (id) VALUES (\${payload.id})\`)
          )
        `
      })
    ]
  }),
  fileKinds: [
    EventMakeFileKind,
    EventLayerLiveFileKind,
    CommandMakeFileKind,
    CommandLayerLiveFileKind,
    QueryFileKind,
    ReactionMakeFileKind,
    ReactionLayerLiveFileKind
  ]
})
