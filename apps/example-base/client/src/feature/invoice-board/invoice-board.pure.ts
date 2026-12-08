import { getRecordedStack, getStackText } from "@will/core/call-stack"
import type { GetStackTextsInputSchema } from "./invoice-board.schema.ts"

export const getStackTexts = ({ log, limit }: typeof GetStackTextsInputSchema.Type) =>
  log.commands
    .toReversed()
    .slice(0, limit)
    .map((command) => ({
      id: command.id,
      text: getStackText({ lines: getRecordedStack({ command, events: log.events, reactions: log.reactions }) })
    }))
