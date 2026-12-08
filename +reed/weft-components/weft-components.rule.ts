import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ViewFileKind } from "../component-parts/view.rule-file-kind.ts"
import { InlineStyleLint } from "./inline-style.rule-lint.ts"
import { RawClassLint } from "./raw-class.rule-lint.ts"

export const WeftComponentsRule = Rule.make({
  id: "weft-components",
  description: RuleDescription.make({
    title: "Weft components",
    category: "Client · effect-ui",
    summary:
      "A view is built from Weft components. It never styles an element itself: no `style` attribute and no class name. How a thing looks is a recipe in `platform/ui`, so it is themed, typed and extracted at build time like everything else.",
    points: [
      "Reach for a component in `platform/ui` first: `VStack`, `HStack`, `Text`, `Button`, `Separator` and the rest.",
      "When none fits, add one: its parts in `x.parts.constant.ts`, its look in `x.component.recipe.ts` and the element in `x.ts`.",
      "A look that changes with data is a variant or a state of the recipe. A value only known at runtime, such as a position, is a prop of the component, which sets it.",
      "`platform/ui` is where recipes meet elements, so it is not checked."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/client/src/feature/note/note.view.ts",
        code: `
          import type { Html } from "@effect/ui/html"
          import { VStack } from "../../platform/ui/stack.ts"
          import { Text } from "../../platform/ui/text.ts"

          export const Note = <Msg>(h: Html.H<Msg>, title: string) =>
            VStack(h.section, { gap: "2" }).attr("aria-label", title).children(Text(h.p, { size: "2" }).children(title))
        `
      }),
      RuleExample.make({
        title: "an inline style",
        file: "apps/x/client/src/feature/note/note.view.ts",
        code: `
          import type { Html } from "@effect/ui/html"

          export const Note = <Msg>(h: Html.H<Msg>, title: string) =>
            h.p.attr("style", "margin: 0; color: gray;").children(title)
        `,
        flags: InlineStyleLint
      }),
      RuleExample.make({
        title: "a class name",
        file: "apps/x/client/src/feature/note/note.view.ts",
        code: `
          import type { Html } from "@effect/ui/html"

          export const Note = <Msg>(h: Html.H<Msg>, title: string) => h.p.class("note-title").children(title)
        `,
        flags: RawClassLint
      })
    ]
  }),
  appliesTo: [ViewFileKind],
  linting: [InlineStyleLint, RawClassLint]
})
