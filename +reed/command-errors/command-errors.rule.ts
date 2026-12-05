import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { CommandFileKind } from "../component-parts/command.rule-file-kind.ts"
import { PropagateErrorsLint } from "./propagate-errors.rule-lint.ts"

export const CommandErrorsRule = Rule.make({
  id: "command-errors",
  description: RuleDescription.make({
    title: "Command errors",
    category: "Client",
    summary:
      "A Command's body lets its typed error through. The Command declares the error, and the update that issues it decides what the error means on screen.",
    points: [
      "Declare the failure as the Command's `error` and its result as `success`. The body doesn't turn either into a message.",
      "Name the errors the Command can't have with `Effect.catchTags`, such as `HttpClientError: Effect.die`. A catch-all (`Effect.catch`) hides the ones nobody named (`propagate-errors`).",
      "Map both channels where the Command is issued, with `Command.match` in the `*.update.ts`.",
      "`Effect.mapError` is fine: it still leaves a typed error to propagate."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/client/src/feature/note/note.command.ts",
        code: `
          import { Command } from "@effect/ui"
          import { Effect, Schema } from "effect"

          export class NoteTitleMissingError extends Schema.TaggedError<NoteTitleMissingError>()(
            "NoteTitleMissingError",
            {}
          ) {}

          export class SaveCommand extends Command.Service<SaveCommand>()("notes/Save", {
            args: { title: Schema.String },
            success: Schema.Void,
            error: NoteTitleMissingError
          }) {
            static readonly layer = this.toLayer(({ title }) =>
              save(title).pipe(Effect.asVoid, Effect.catchTags({ HttpClientError: Effect.die }))
            )
          }
        `
      }),
      RuleExample.make({
        title: "the body turns the error into a message",
        file: "apps/x/client/src/feature/draft/draft.command.ts",
        code: `
          import { Command } from "@effect/ui"
          import { Effect, Schema } from "effect"

          export class SaveCommand extends Command.Service<SaveCommand>()("drafts/Save", {
            args: { title: Schema.String },
            success: Schema.String
          }) {
            static readonly layer = this.toLayer(({ title }) =>
              save(title).pipe(Effect.match({ onSuccess: () => "saved", onFailure: () => "failed" }))
            )
          }
        `,
        flags: PropagateErrorsLint
      }),
      RuleExample.make({
        title: "a catch-all that picks the error by hand",
        file: "apps/x/client/src/feature/draft/draft.command.ts",
        code: `
          import { Command } from "@effect/ui"
          import { Effect, Schema } from "effect"

          export class SaveCommand extends Command.Service<SaveCommand>()("drafts/Save", {
            args: { title: Schema.String },
            success: Schema.Void
          }) {
            static readonly layer = this.toLayer(({ title }) =>
              save(title).pipe(Effect.catch((error) => Effect.die(error)))
            )
          }
        `,
        flags: PropagateErrorsLint
      })
    ]
  }),
  appliesTo: [CommandFileKind],
  linting: [PropagateErrorsLint]
})
