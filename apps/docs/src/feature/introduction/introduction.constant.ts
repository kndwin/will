import type { BlockSchema, PageSchema } from "../../platform/content/content.schema.ts"
import {
  callStackCode,
  commandCode,
  eventCode,
  projectionCode,
  reactionCode
} from "../../platform/example/example.constant.ts"

export const introductionStack: typeof BlockSchema.Type = {
  _tag: "Code",
  title: "the call stack this module declares",
  code: callStackCode,
  language: "plain"
}

export const introductionCode: typeof BlockSchema.Type = {
  _tag: "Files",
  files: [
    { name: "invoice.command.ts", code: commandCode, language: "ts" },
    { name: "invoice.event.ts", code: eventCode, language: "ts" },
    { name: "invoice.projection.ts", code: projectionCode, language: "ts" },
    { name: "invoice.reaction.ts", code: reactionCode, language: "ts" }
  ]
}

export const introductionPage: typeof PageSchema.Type = {
  title: "will",
  summary: "Commands, events and reactions for Effect: event sourcing that stays strongly consistent.",
  sections: [{ heading: "How it fits", blocks: [introductionStack, introductionCode] }]
}

export const introductionPoints = [
  {
    title: "One transaction",
    text: "The command row, its events and the table rows they project to commit together, so a read is never behind the log."
  },
  {
    title: "Every event has a command",
    text: "The log reads as a call stack: what was asked, what it wrote and what that set off."
  },
  {
    title: "Reactions chain",
    text: "A reaction runs after the commit and returns events, for failure as well as success, and each can set off the next. Make its handler durable and a failed run is retried, and picked up again after a restart."
  }
]
