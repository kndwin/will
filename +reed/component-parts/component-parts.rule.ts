import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ComponentFileKind } from "../component-files/component.rule-file-kind.ts"
import { UpdateFileKind } from "./update.rule-file-kind.ts"
import { ViewFileKind } from "./view.rule-file-kind.ts"
import { CommandFileKind } from "./command.rule-file-kind.ts"
import { SubscriptionFileKind } from "./subscription.rule-file-kind.ts"
import { RouteFileKind } from "./route.rule-file-kind.ts"
import { TypeOnlyDefinitionLint } from "./type-only-definition.rule-lint.ts"
import { CommandsInCommandFilesLint } from "./commands-in-command-files.rule-lint.ts"

export const ComponentPartsRule = Rule.make({
  id: "component-parts",
  description: RuleDescription.make({
    title: "Component parts",
    category: "Client · effect-ui",
    summary:
      "A stateful `@effect/ui` component is split by concern, one file kind each. `x.component.ts` makes the definition (`Html.component`) and wires the parts into it. Each part is a function of the definition, so the definition types it, and imports it as a type only: the component imports the parts at runtime, so a value import back would be a cycle that fails at load.",
    table: {
      head: ["file", "holds", "built with", "named"],
      rows: [
        [
          "`x.schema.ts`",
          "props, model, message and events Schemas",
          "`Schema.Struct`, `UiSchema.TaggedEnum`",
          "`…Schema`"
        ],
        [
          "`x.component.ts`",
          "the definition and the wiring",
          "`Html.component({ … })`, then `XDef.make({ … })`",
          "`XDef` and PascalCase"
        ],
        [
          "`x.update.ts`",
          "how the model changes, per message",
          "`(def: typeof XDef) => def.update({ … })`",
          "`update`, `handle…`"
        ],
        ["`x.view.ts`", "the view and its fragments", "`(def: typeof XDef) => def.view(f)`", "`view`, `head`, Pascal"],
        ["`x.command.ts`", "the only place effects run", "`Command.make`, `Command.Service`", "`…Command`"],
        [
          "`x.subscription.ts`",
          "live queries, Router changes, timers, events",
          "`(def: typeof XDef) => def.subscriptions(f)`",
          "`subscriptions`"
        ],
        ["`x.route.ts`", "the feature's URLs", "`Route.make(path, { params, search })`, `Route.union`", "`…Route`"]
      ]
    },
    points: [
      '`x.component.ts` reads `export const XDef = Html.component({ name: "X", model: XModelSchema, message: XMessageSchema })` and `export const X = XDef.make({ init, update: update(XDef), view: view(XDef), subscriptions: subscriptions(XDef) })`.',
      "Effects never run in `update` or `view`: they return Commands, which `$.run(...)` hands to the runtime. Commands are defined only in `*.command.ts` (`commands-in-command-files`).",
      "`update`, `view` and `route` files are data modules (`pure-files`).",
      "A page with no state of its own is just a view: `x.route.ts` plus `x.view.ts` exporting `XPage(h, …)`.",
      "Part names are checked by `function-names`."
    ],
    examples: [
      RuleExample.make({
        title: "a Command in its own file",
        file: "apps/x/client/src/feature/copy/copy.command.ts",
        code: `
          import { Command } from "@effect/ui"
          import { Effect } from "effect"

          export const CopyTextCommand = Command.make("weft/Copy", { args: {} }, () => Effect.void)
        `
      }),
      RuleExample.make({
        title: "an update that runs a Command",
        file: "apps/x/client/src/feature/copy/copy.update.ts",
        code: `
          import { CopyTextCommand } from "./copy.command.ts"
          import type { CopyDef } from "./copy.component.ts"

          export const update = (def: typeof CopyDef) => def.update({ Pressed: ($) => $.run(CopyTextCommand.make({})) })
        `
      }),
      RuleExample.make({
        title: "a Command defined in an update",
        file: "apps/x/client/src/feature/copy/paste.update.ts",
        code: `
          import { Command } from "@effect/ui"
          import { Effect } from "effect"
          import type { CopyDef } from "./copy.component.ts"

          const Paste = Command.make("weft/Paste", { args: {} }, () => Effect.void)
          export const update = (def: typeof CopyDef) => def.update({ Pressed: ($) => $.run(Paste.make({})) })
        `,
        flags: CommandsInCommandFilesLint
      }),
      RuleExample.make({
        title: "a part importing the component as a value",
        file: "apps/x/client/src/feature/copy/copy.view.ts",
        code: `
          import { CopyDef } from "./copy.component.ts"

          export const view = CopyDef.view(() => null)
        `,
        flags: TypeOnlyDefinitionLint
      })
    ]
  }),
  fileKinds: [UpdateFileKind, ViewFileKind, CommandFileKind, SubscriptionFileKind, RouteFileKind],
  appliesTo: [ComponentFileKind, UpdateFileKind, ViewFileKind, CommandFileKind, SubscriptionFileKind, RouteFileKind],
  linting: [TypeOnlyDefinitionLint, CommandsInCommandFilesLint]
})
