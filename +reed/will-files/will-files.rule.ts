import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { CommandHandlerFileKind } from "./command-handler.rule-file-kind.ts"
import { EventFileKind } from "./event.rule-file-kind.ts"
import { ModuleFileKind } from "./module.rule-file-kind.ts"
import { ProjectionFileKind } from "./projection.rule-file-kind.ts"
import { QueryFileKind } from "./query.rule-file-kind.ts"
import { ReactionHandlerFileKind } from "./reaction-handler.rule-file-kind.ts"
import { ReactionFileKind } from "./reaction.rule-file-kind.ts"

export const WillFilesRule = Rule.make({
  id: "will-files",
  description: RuleDescription.make({
    title: "Will files",
    category: "Server",
    summary:
      "A Will module is written as one file per part: its events, its commands and their handlers, its projections, its reactions and their handlers, and the module that collects them. It takes the place of a repository and a service.",
    table: {
      head: ["file", "what it holds", "exports"],
      rows: [
        ["`*.event.ts`", "`Event.make`: a fact, with its payload and key", "`…Event`"],
        [
          "`*.command.ts`",
          "a `Command.Service` class: a request, its payload and the events it may write",
          "`…Command`"
        ],
        ["`*.command-handler.ts`", "a Layer for a command: reads tables, decides, returns events", "`…CommandHandler`"],
        ["`*.projection.ts`", "`Projection.make`: the SQL each event runs against tables", "`…Projection`"],
        ["`*.query.ts`", "an Effect that reads tables and writes nothing", "`…Query`"],
        [
          "`*.reaction.ts`",
          "a `Reaction.Service` class: the event it runs after and the events it may return",
          "`…Reaction`"
        ],
        ["`*.reaction-handler.ts`", "a Layer for a reaction: side effects, then new events", "`…ReactionHandler`"],
        ["`*.module.ts`", "`Module.make`: the commands, projections and reactions under one name", "`…Module`"]
      ]
    },
    points: [
      "A command and a reaction are service classes, declared apart from their handlers, so a client can import the declaration without the server code behind it.",
      "A handler is a Layer for its class: `PayInvoiceCommand.toLayer(…)`, `Layer.succeed(PayInvoiceCommand, …)` or `Layer.effect(…)` when it needs other services. A module lists the classes, and `Will.layer` requires each handler, so a missing one is a type error.",
      "Durability belongs to the reaction's handler layer, not the reaction: `toLayer(handle, { durable: { retry } })`, or `Durable.make(Reaction, { retry })` merged in.",
      "A command handler never writes a table and a projection never does anything else. Side effects go in a reaction handler.",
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

          export const NoteAddedEvent = Event.make("NoteAdded", {
            payload: { id: Schema.String },
            key: (payload) => payload.id
          })
        `
      }),
      RuleExample.make({
        file: "apps/x/server/src/feature/note/note.module.ts",
        code: `
          import * as Module from "@will/core/module"

          export const NoteModule = Module.make("note", { commands: [], projections: [], reactions: [] })
        `
      })
    ]
  }),
  fileKinds: [
    EventFileKind,
    CommandHandlerFileKind,
    ProjectionFileKind,
    QueryFileKind,
    ReactionFileKind,
    ReactionHandlerFileKind,
    ModuleFileKind
  ]
})
