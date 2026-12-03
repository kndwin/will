import type { PageSchema } from "../../platform/content/content.schema.ts"
import { statusText } from "../../platform/example/example.constant.ts"

export const designNotesPage: typeof PageSchema.Type = {
  title: "Design notes",
  summary: "What Will takes from Effect, the two things it adds, the constraint it leans on, and what isn't built yet.",
  sections: [
    {
      heading: "Status",
      blocks: [{ _tag: "Text", text: statusText }]
    },
    {
      heading: "What comes from Effect",
      blocks: [
        {
          _tag: "Table",
          columns: ["Piece", "From", "Used for"],
          rows: [
            ["Event, EventGroup", "effect/eventlog", "Defining events: tag, payload and primary key."],
            [
              "EventLog, EventJournal",
              "effect/eventlog",
              "Appending events and running their handlers in one transaction."
            ],
            ["Workflow, Activity", "effect/workflow", "Durable reactions."],
            ["Schema", "effect", "Every payload and error."]
          ]
        }
      ]
    },
    {
      heading: "What Will adds",
      blocks: [
        {
          _tag: "Cards",
          cards: [
            {
              label: "in front of events",
              title: "Command",
              text: "Kicks off events. Every event is tied back to the command that began it."
            },
            {
              label: "after events",
              title: "Reaction",
              text: "Triggers off an event and returns new events. Optionally durable, as a workflow with activities."
            },
            {
              label: "on events",
              title: "A constraint",
              text: "An event only projects to tables, so the log and its tables commit together."
            }
          ]
        }
      ]
    },
    {
      heading: "The trade",
      blocks: [
        {
          _tag: "Text",
          text: "Requiring projections to be SQL in the log's own database gives up read models in other stores, at least as projections. A search index or a cache is fed by a reaction instead, and is eventually consistent like any other side effect. What that buys is that the tables a command reads are never stale, which removes the hardest part of event sourcing from everyday code."
        }
      ]
    },
    {
      heading: "Not built yet",
      blocks: [
        {
          _tag: "Table",
          columns: ["Piece", "State"],
          rows: [
            ["@will/core: Command, Projection, Reaction, Module", "Designed. The docs show the intended API."],
            ["Recording command ids and causes on events", "Designed."],
            ["Checking a module's call stacks as a graph", "Designed."],
            ["Rebuilding a table by replaying its projection", "Designed."]
          ]
        }
      ]
    }
  ]
}
