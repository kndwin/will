import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ConstantFileKind } from "./constant.rule-file-kind.ts"
import { NoFunctionsLint } from "./no-functions.rule-lint.ts"

export const ConstantFilesRule = Rule.make({
  id: "constant-files",
  description: RuleDescription.make({
    title: "Constant files",
    category: "File kinds",
    summary:
      "A `*.constant.ts` holds values: lookup tables, descriptors, lists of pages, ids, and the types that describe them. It is the place for data that isn't a Schema and isn't a function.",
    points: [
      "No exported functions or classes. A function goes in a `*.pure.ts`; a Schema in a `*.schema.ts`.",
      "A value may be computed by a call (`Point.make(0, 0)`), as long as the result is data.",
      "It is a data module, so `pure-files` applies. It has no logic of its own, so it needs no colocated test."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/size/size.constant.ts",
        code: `
          export const sizes = ["sm", "md"] as const
          export type Size = (typeof sizes)[number]
          export const labels = { sm: "Small", md: "Medium" } satisfies Record<Size, string>
        `
      }),
      RuleExample.make({
        title: "a function",
        file: "packages/x/src/feature/size/size.constant.ts",
        code: `
          export const sizes = ["sm", "md"] as const
          export const label = (s: string) => s.toUpperCase()
        `,
        flags: NoFunctionsLint
      }),
      RuleExample.make({
        title: "a class",
        file: "packages/x/src/feature/size/size.constant.ts",
        code: `export class Sizes {}`,
        flags: NoFunctionsLint
      })
    ]
  }),
  fileKinds: [ConstantFileKind],
  appliesTo: [ConstantFileKind],
  linting: [NoFunctionsLint]
})
