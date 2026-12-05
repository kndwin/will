import type { PageSchema } from "../../platform/content/content.schema.ts"
import { statusText } from "../../platform/example/example.constant.ts"

export const designNotesPage: typeof PageSchema.Type = {
  title: "Design notes",
  summary: "What Will takes from Effect, the two things it adds, the constraint it leans on, and what is built so far.",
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
            ["SqlClient, Migrator", "effect/sql", "The log's own tables, and the transaction a command runs in."],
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
              text: "Triggers off an event and returns new events. Optionally durable: run once per event and retried on a schedule, which the runtime does with effect/workflow."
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
      heading: "Where the log lives",
      blocks: [
        {
          _tag: "Text",
          text: "Will started on Effect's EventLog and moved off it. That log is built for local-first sync, where a journal converges later, and its events carry a result and an error, which makes them closer to commands than to facts. Will's events are its own, one value each, and its log is three tables, will_commands, will_events and will_reactions, in the same database as the tables the events project to. That is what lets a command, its events and their rows commit in one transaction. The log's tables are Will's own: an app reads and syncs the tables its events project to, not the log."
        }
      ]
    },
    {
      heading: "What is built",
      blocks: [
        {
          _tag: "Table",
          columns: ["Piece", "State"],
          rows: [
            ["@will/core: Command, Projection, Reaction, Module, Will", "Built, in packages/core. Not published yet."],
            [
              "Recording command ids and causes on events",
              "Built: every event row carries its command and, if it has one, its reaction."
            ],
            [
              "Checking a module's call stacks as a graph",
              "Built: Will.layer rejects an event nothing projects and a reaction loop."
            ],
            ["Durable reactions", "Built on effect/workflow. The examples use the in-memory engine."],
            ["Reads", "Not Will's: a query file over the tables, or a Warp shape."],
            ["Rebuilding a table by replaying its projection", "Not built."]
          ]
        }
      ]
    }
  ]
}
