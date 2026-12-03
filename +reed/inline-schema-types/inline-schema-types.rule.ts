import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { NoTypeAliasesLint } from "./no-type-aliases.rule-lint.ts"

export const InlineSchemaTypesRule = Rule.make({
  id: "inline-schema-types",
  description: RuleDescription.make({
    title: "Inline Schema types",
    category: "Code style",
    summary:
      "In Will a Schema's type isn't given a name of its own: write `typeof PageSchema.Type` where it's used, so every use points at the Schema (`types-from-schema` derives types from Schemas; this rule keeps them unnamed).",
    points: [
      "`export type Page = typeof PageSchema.Type` is an error (`no-type-aliases`), in a `*.schema.ts` and everywhere else.",
      "A pure function's input is `typeof XInputSchema.Type` (`pure-files/schema-input`)."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/page/page.pure.ts",
        code: `
          import type { PageSchema } from "./page.schema.ts"

          export const getTitle = ({ title }: typeof PageSchema.Type) => title
        `
      }),
      RuleExample.make({
        title: "an alias for a Schema's type",
        file: "packages/x/src/feature/page/page.schema.ts",
        code: `
          import { Schema } from "effect"

          export const PageSchema = Schema.Struct({ id: Schema.String })
          export type Page = typeof PageSchema.Type
        `,
        flags: NoTypeAliasesLint
      })
    ]
  }),
  linting: [NoTypeAliasesLint]
})
