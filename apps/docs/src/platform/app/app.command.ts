import { Command } from "@effect/ui"
import { Effect, Schema } from "effect"
import { AppMessageSchema, CopyPageFailedError } from "./app.schema.ts"

export class CopyPageCommand extends Command.Service<CopyPageCommand>()("will/docs/CopyPage", {
  args: { text: Schema.String },
  success: Schema.Void,
  error: CopyPageFailedError
}) {
  static readonly layer = this.toLayer(({ text }) =>
    Effect.tryPromise({ try: () => navigator.clipboard.writeText(text), catch: () => new CopyPageFailedError() })
  )
}

export const ClearCopiedPageCommand = Command.make("will/docs/ClearCopiedPage", { args: {}, mode: "switch" }, () =>
  Effect.sleep("2 seconds").pipe(Effect.as(AppMessageSchema.ClearedCopiedPage()))
)
