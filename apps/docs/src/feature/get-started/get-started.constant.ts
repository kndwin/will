import type { PageSchema } from "../../platform/content/content.schema.ts"
import {
  addTableCode,
  commandStacks,
  commandCode,
  commandHandlerCode,
  eventCode,
  eventStacks,
  eventHandlerCode,
  reactionCode,
  reactionHandlerCode,
  runCode,
  statusText
} from "../../platform/example/example.constant.ts"

export const getStartedPage: typeof PageSchema.Type = {
  title: "Get started",
  summary:
    "One module, start to finish: an event, the command that writes it, the table it projects to, and a reaction that answers it.",
  sections: [
    {
      heading: "Where Will is",
      blocks: [
        { _tag: "Text", text: statusText },
        {
          _tag: "Text",
          text: "This page follows one command, PayInvoice, from the call to the last event it causes. The same module runs in apps/example-base, written three times, with effect/sql, effect-qb and reylo, and in apps/example-warp, where Warp streams its tables to the client."
        }
      ]
    },
    {
      heading: "1. Name what happens",
      blocks: [
        {
          _tag: "Text",
          text: "Start with the events: the facts the module records. Each is an Event.Service class and has a tag, a payload Schema and a key."
        },
        { _tag: "Code", title: "invoice.event.make.ts", code: eventCode, language: "ts" }
      ]
    },
    {
      heading: "2. Write the command that causes it",
      blocks: [
        {
          _tag: "Text",
          text: "A command is the only way in. It names its payload and the events it may write, and its handler reads the tables, decides, and returns events. It never writes a row itself."
        },
        { _tag: "Code", title: "invoice.command.make.ts", code: commandCode, language: "ts" },
        { _tag: "Code", title: "invoice.command.layer.live.ts", code: commandHandlerCode, language: "ts" }
      ]
    },
    {
      heading: "3. Project each event to a table",
      blocks: [
        {
          _tag: "Text",
          text: "An event's handler is its projection: it says what the event does to a table, and that is all an event can do. Will appends a command's events and runs their projections in one transaction, so the tables are never behind the log."
        },
        { _tag: "Code", title: "invoice.event.layer.live.ts", code: eventHandlerCode, language: "ts" }
      ]
    },
    {
      heading: "4. React to it",
      blocks: [
        {
          _tag: "Text",
          text: "Everything that isn't a table write goes in a reaction: it runs after an event has committed, and returns new events. Pipe its handler through SendReceiptReaction.durable and the runtime runs it once per event and retries it on a schedule; the handler stays a plain Effect."
        },
        { _tag: "Code", title: "invoice.reaction.make.ts", code: reactionCode, language: "ts" },
        { _tag: "Code", title: "invoice.reaction.layer.live.ts", code: reactionHandlerCode, language: "ts" }
      ]
    },
    {
      heading: "5. Read the call stack",
      blocks: [
        {
          _tag: "Text",
          text: "Those declarations are a whole call stack, and every event recorded under it carries the id of the PayInvoice call that began it. A stack can be read from a command down, or from any event down."
        },
        commandStacks,
        eventStacks
      ]
    },
    {
      heading: "6. Run it",
      blocks: [
        {
          _tag: "Text",
          text: "Will.layer takes the commands and reactions and gives back the Will service. It needs a handler for each, and an event handler for every event they can write: one left out is a type error. dispatch runs a command in one transaction, then forks the reactions its events set off. The layer fails to build if a reaction leads back to itself."
        },
        {
          _tag: "Text",
          text: "Will keeps its log in three tables of its own: will_commands, will_events and will_reactions. They are a recipe, not an import: will add table copies them into your project in the form your tooling takes, and they are yours afterwards. Pick what creates your tables with --with (effect-sql, effect-qb or reylo) and the database with --database (sqlite or postgres)."
        },
        { _tag: "Code", title: "add Will's tables", code: addTableCode, language: "plain" },
        { _tag: "Code", title: "main.ts", code: runCode, language: "ts" }
      ]
    }
  ]
}
