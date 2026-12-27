import type { BlockSchema, PageSchema } from "../../platform/content/content.schema.ts"
import {
  commandCode,
  commandStacks,
  eventCode,
  eventStacks,
  eventHandlerCode,
  reactionCode
} from "../../platform/example/example.constant.ts"

export const introductionCode: typeof BlockSchema.Type = {
  _tag: "Files",
  files: [
    { name: "invoice.command.make.ts", code: commandCode, language: "ts" },
    { name: "invoice.event.make.ts", code: eventCode, language: "ts" },
    { name: "invoice.event.layer.live.ts", code: eventHandlerCode, language: "ts" },
    { name: "invoice.reaction.make.ts", code: reactionCode, language: "ts" }
  ]
}

export const planTitle = "Used with Plan"

export const planText =
  "Plan is a language for specifying an app before it is built. A plan declares its commands, events and reactions: plan generate writes the Will declarations and leaves you the handlers, and plan tla checks every order they can run in."

export const planUrl = "https://plan.kndwin.dev"

export const introductionPage: typeof PageSchema.Type = {
  title: "will",
  summary: "Commands, events and reactions for Effect: event sourcing that stays strongly consistent.",
  sections: [
    { heading: "How it fits", blocks: [commandStacks, eventStacks, introductionCode] },
    { heading: planTitle, blocks: [{ _tag: "Text", text: `${planText} ${planUrl}` }] }
  ]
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
