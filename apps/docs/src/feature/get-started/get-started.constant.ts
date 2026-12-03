import type { PageSchema } from "../../platform/content/content.schema.ts"
import {
  callStackCode,
  commandCode,
  eventCode,
  moduleCode,
  projectionCode,
  reactionCode,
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
          text: "So this page is a walk through the model, not an install guide. It follows one command, PayInvoice, from the call to the last event it causes."
        }
      ]
    },
    {
      heading: "1. Name what happens",
      blocks: [
        {
          _tag: "Text",
          text: "Start with the events: the facts the module records. They are an EventGroup from effect/eventlog, unchanged. Each has a tag, a payload Schema and a primary key."
        },
        { _tag: "Code", title: "invoice.event.ts", code: eventCode, language: "ts" }
      ]
    },
    {
      heading: "2. Write the command that causes it",
      blocks: [
        {
          _tag: "Text",
          text: "A command is the only way in. It names its payload and the events it may write, and its handler reads the tables, decides, and returns events. It never writes a row itself."
        },
        { _tag: "Code", title: "invoice.command.ts", code: commandCode, language: "ts" }
      ]
    },
    {
      heading: "3. Project each event to a table",
      blocks: [
        {
          _tag: "Text",
          text: "A projection says what each event does to a table, and that is all an event can do. Will appends a command's events and runs their projections in one transaction, so the tables are never behind the log."
        },
        { _tag: "Code", title: "invoice.projection.ts", code: projectionCode, language: "ts" }
      ]
    },
    {
      heading: "4. React to it",
      blocks: [
        {
          _tag: "Text",
          text: "Everything that isn't a table write goes in a reaction: it runs after an event has committed, and returns new events. Mark it durable and it runs as a workflow, with its side effects as activities."
        },
        { _tag: "Code", title: "invoice.reaction.ts", code: reactionCode, language: "ts" }
      ]
    },
    {
      heading: "5. Put the module together",
      blocks: [
        { _tag: "Code", title: "invoice.module.ts", code: moduleCode, language: "ts" },
        {
          _tag: "Text",
          text: "The module now declares a whole call stack, and every event recorded under it carries the id of the PayInvoice call that began it."
        },
        { _tag: "Code", title: "what PayInvoice causes", code: callStackCode, language: "plain" }
      ]
    }
  ]
}
