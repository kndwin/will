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
