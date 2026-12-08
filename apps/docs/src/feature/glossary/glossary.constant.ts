import type { PageSchema } from "../../platform/content/content.schema.ts"

export const glossaryPage: typeof PageSchema.Type = {
  title: "Glossary",
  summary: "Every term the docs use and what it means. Read top to bottom, it follows one request through a module.",
  sections: [
    {
      heading: "The pieces",
      blocks: [
        {
          _tag: "Api",
          entries: [
            {
              name: "Module",
              text: "One feature's events, commands, projections and reactions, kept in one folder. It takes the place of a repository and a service."
            },
            {
              name: "Command",
              text: "A request to change something, with a payload, the events it may write and the errors it may fail with. The only thing that starts work."
            },
            {
              name: "Command handler",
              text: "A Layer for a command. Reads tables, decides, and returns events or fails. It writes no rows and calls nothing outside."
            },
            {
              name: "Event",
              signature: "@will/core/event",
              text: "A fact, named in the past tense, declared as an Event.Service class. It is only written by a command or a reaction."
            },
            {
              name: "Projection",
              text: "The SQL an event runs against tables, given as the event's handler: a Layer for the event. The only thing an event does, and it commits with the event."
            },
            {
              name: "Reaction",
              text: "Runs after an event has committed and returns new events. Where side effects go."
            },
            {
              name: "Durable reaction",
              signature: "Reaction.durable",
              text: "A reaction whose handler layer is piped through its durable({ retry }): it runs once per event, and is run again on that schedule when it fails. The runtime does it with effect/workflow."
            }
          ]
        }
      ]
    },
    {
      heading: "The ideas",
      blocks: [
        {
          _tag: "Api",
          entries: [
            {
              name: "Event log",
              text: "The append-only record of every event. It is the source; tables are derived from it."
            },
            {
              name: "Command id",
              text: "The id of one run of a command. Every event it leads to carries it, however many reactions later."
            },
            {
              name: "Cause",
              text: "What wrote an event: its command, or the reaction and the event that reaction ran after."
            },
            {
              name: "Call stack",
              text: "The tree from a command, through its events and their reactions, to the last event. Declared by the module, and recorded for every request."
            },
            {
              name: "Strong consistency",
              text: "A read after a command sees its result. It holds because events and their projections commit in one transaction."
            },
            {
              name: "Projection constraint",
              text: "The rule that an event only projects to tables. It is what lets projections run in the transaction."
            }
          ]
        }
      ]
    }
  ]
}
