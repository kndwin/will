import type { PageSchema } from "../../platform/content/content.schema.ts"
import { eventCode, eventStacks } from "../../platform/example/example.constant.ts"

const envelope = `{
  "id": "evt_01J9…",
  "tag": "InvoicePaid",
  "key": "inv_42",
  "payload": { "invoiceId": "inv_42", "amount": 1200 },

  // where it came from
  "commandId": "cmd_01J9…",
  "reactionId": null,
  "createdAt": 1764768000000
}`

export const eventsPage: typeof PageSchema.Type = {
  title: "Events",
  summary:
    "An event is a fact: something that happened, named in the past tense. Each one is declared on its own, and the log records where it came from.",
  sections: [
    {
      heading: "One value per event",
      blocks: [
        {
          _tag: "Text",
          text: "Event.Service declares one event as a class: a tag, a payload Schema and a key, the id of the thing the event is about. Each event is its own class, so a command and a reaction name exactly the events they may write, and a handler writes one with its make."
        },
        { _tag: "Code", title: "invoice.event.make.ts", code: eventCode, language: "ts" },
        {
          _tag: "Text",
          text: "An event has a call stack of its own: the reactions it sets off, and the events those return."
        },
        eventStacks
      ]
    },
    {
      heading: "The rules",
      blocks: [
        {
          _tag: "Table",
          columns: ["Rule", "Why"],
          rows: [
            [
              "An event is only written by a command or a reaction.",
              "There is no free-standing write, so nothing appears in the log without a cause."
            ],
            [
              "An event records its command, and the reaction and event that led to it, if any.",
              "The log is a set of call stacks, not a flat list."
            ],
            [
              "An event only projects to tables.",
              "Projections can run in the transaction that appends the event, which keeps reads consistent."
            ]
          ]
        },
        { _tag: "Code", title: "an event in the log", code: envelope, language: "plain" }
      ]
    },
    {
      heading: "Naming",
      blocks: [
        {
          _tag: "Text",
          text: "A command is an instruction and can be refused: PayInvoice. An event has already happened and can't be: InvoicePaid. If an event's name reads like an instruction, it is probably a command that a reaction should be running."
        }
      ]
    }
  ]
}
