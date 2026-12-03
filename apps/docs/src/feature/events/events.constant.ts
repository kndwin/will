import type { PageSchema } from "../../platform/content/content.schema.ts"
import { eventCode } from "../../platform/example/example.constant.ts"

const envelope = `{
  "id": "evt_01J9…",
  "tag": "InvoicePaid",
  "primaryKey": "inv_42",
  "payload": { "invoiceId": "inv_42", "amount": 1200 },

  // added by Will
  "commandId": "cmd_01J9…",
  "causedBy": { "command": "PayInvoice" }
}`

export const eventsPage: typeof PageSchema.Type = {
  title: "Events",
  summary:
    "An event is a fact: something that happened, named in the past tense. Will uses Effect's events as they are and adds where each one came from.",
  sections: [
    {
      heading: "Effect's events, unchanged",
      blocks: [
        {
          _tag: "Text",
          text: "Will doesn't define its own event type. An event is an Event from effect/eventlog, collected in an EventGroup: a tag, a payload Schema and a primary key. Anything that already understands an EventGroup understands a Will module's events."
        },
        { _tag: "Code", title: "invoice.event.ts", code: eventCode, language: "ts" }
      ]
    },
    {
      heading: "What Will adds",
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
