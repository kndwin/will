import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ComponentFileKind } from "./component.rule-file-kind.ts"
import { AppComponentLint } from "./app-component.rule-lint.ts"

export const ComponentFilesRule = Rule.make({
  id: "component-files",
  description: RuleDescription.make({
    title: "Component files",
    category: "Client · effect-ui",
    summary:
      "A `*.component.ts` exports an `Html.component`: an app's own stateful UI, built from the weft components that `weft add` copied into `src/platform/ui/`. A stateful component is split into parts (`component-parts`), and the `*.component.ts` only wires them: `XDef.make({ init, update, view, subscriptions })`.",
    points: [
      "Exports are a PascalCase component and its `…Def`, or `on…` for a handler (`function-names`).",
      "Styled primitives and view helpers are not app code: they come from weft, and `weft add` keeps them in `src/platform/ui/`, which `reed.config.ts` ignores."
    ],
    examples: [
      RuleExample.make({
        title: "an app component",
        file: "apps/x/client/src/feature/todos/todos.component.ts",
        code: `
          import { Html } from "@effect/ui/html"
          export const Todos = Html.component({ name: "Todos" })
        `
      }),
      RuleExample.make({
        title: "a view function",
        file: "apps/x/client/src/feature/badge/badge.component.ts",
        code: `export const Badge = (h: { span: unknown }) => h.span`,
        flags: AppComponentLint
      })
    ]
  }),
  fileKinds: [ComponentFileKind],
  appliesTo: [ComponentFileKind],
  linting: [AppComponentLint]
})
