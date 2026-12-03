import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { PrefixLint } from "./prefix.rule-lint.ts"
import { MappersInMapFilesLint } from "./mappers-in-map-files.rule-lint.ts"
import { SchemaSuffixLint } from "./schema-suffix.rule-lint.ts"

export const FunctionNamesRule = Rule.make({
  id: "function-names",
  description: RuleDescription.make({
    title: "Function names",
    category: "Code style",
    summary:
      "A function's name says what kind of thing it is, and the file kind it lives in decides which names are allowed. Read a call site and you know what it does without opening the file.",
    table: {
      head: ["file", "exported functions are named", "e.g."],
      rows: [
        [
          "`*.pure.ts`",
          "`get…` derives or looks up a value; `compose…` builds new data",
          "`getTotal`, `composeRecipe`"
        ],
        ["`*.pure.map.ts`", "`mapXToY`: turns one representation into another", "`mapNameToInitials`"],
        ["`*.pure.predicate.ts`", "`is…`, `has…`, `should…`: answers yes or no", "`isInScope`"],
        ["`*.make.ts`", "`make`, `make…` for another constructor, or `Service` for a class", "`Point.make`"],
        ["`*.build.ts`", "`make`, `load`, `run`, `compile`, `watch` or `scan`, for Effects", "`loadConfig`"],
        [
          "`*.schema.ts`",
          "every exported Schema is named `…Schema`; Schema classes keep their own names",
          "`PageSchema`"
        ],
        ["any other kind", "what its `RuleFileKind` declares in `exports.expected`", ""]
      ]
    },
    points: [
      "Each file kind declares its naming with `RuleFileKind.make({ exports: { functions, all, expected } })`: `functions` applies to exported functions (an `Effect.fn(…)` counts), `all` to every export. Types are never checked (`prefix`).",
      "This rule holds no list of suffixes: add a file kind anywhere and its names are checked.",
      "`get` versus `map`: a mapper only converts its input (a name → initials). A getter derives something using other data, such as a lookup table. When in doubt, if the name reads naturally as `mapXToY`, it's a mapper.",
      "A `*.make.ts` or `*.service.ts` keeps no mapper of its own (`toUser`, `mapRow`): it imports a `mapXToY` from a `*.pure.map.ts`, where it's tested (`mappers-in-map-files`).",
      "Exported Schemas in a `*.schema.ts` end in `Schema` (`schema-suffix`). Schema classes (`class NotFound extends Schema.TaggedError…`) keep their own names.",
      "`Service` follows effect's own idiom (`Context.Service`): a `*.make.ts` may export a `Service` that builds a `Context.Service` class."
    ],
    sections: [
      {
        heading: "The naming cheatsheet",
        paragraphs: [
          "Names follow [the naming cheatsheet](https://github.com/kettanaito/naming-cheatsheet): action, then high context, then low context, with no contractions. `set`, `reset`, `remove`, `delete` and `handle` change things, so they never name a pure function."
        ]
      }
    ],
    examples: [
      RuleExample.make({
        title: "a mapper",
        file: "packages/x/src/feature/initials/initials.pure.map.ts",
        code: `
          import type { MapNameToInitialsInputSchema } from "./initials.schema.ts"

          export const mapNameToInitials = ({ name }: typeof MapNameToInitialsInputSchema.Type) => name.slice(0, 2)
        `
      }),
      RuleExample.make({
        title: "a Schema and its type",
        file: "packages/x/src/feature/page/page.schema.ts",
        code: `
          import { Schema } from "effect"

          export const PageSchema = Schema.Struct({ id: Schema.String })
          export type Page = typeof PageSchema.Type
        `
      }),
      RuleExample.make({
        title: "an error class",
        file: "packages/x/src/feature/page/page.schema.ts",
        code: `
          import { Schema } from "effect"

          export class PageNotFound extends Schema.TaggedError<PageNotFound>()("PageNotFound", {
            id: Schema.String
          }) {}
        `
      }),
      RuleExample.make({
        title: "a getter in a map file",
        file: "packages/x/src/feature/name/name.pure.map.ts",
        code: `
          import type { NameInputSchema } from "./name.schema.ts"

          export const getInitials = ({ name }: typeof NameInputSchema.Type) => name.slice(0, 2)
        `,
        flags: PrefixLint
      }),
      RuleExample.make({
        title: "a mapper in a predicate file",
        file: "packages/x/src/feature/scope/scope.pure.predicate.ts",
        code: `
          import type { ScopeInputSchema } from "./scope.schema.ts"

          export const mapPathToScope = ({ path }: typeof ScopeInputSchema.Type) => path.length > 0
        `,
        flags: PrefixLint
      }),
      RuleExample.make({
        title: "a helper in a make file",
        file: "packages/x/src/feature/point/point.make.ts",
        code: `
          export const make = (x: number) => ({ x })
          export const flag = () => make(0)
        `,
        flags: PrefixLint
      }),
      RuleExample.make({
        title: "an Effect.fn in a build file",
        file: "packages/x/src/feature/files/files.build.ts",
        code: `
          import { Effect } from "effect"

          export const files = Effect.fn("files")(function* () {
            return yield* Effect.succeed([])
          })
        `,
        flags: PrefixLint
      }),
      RuleExample.make({
        title: "a Schema without the suffix",
        file: "packages/x/src/feature/card/card.schema.ts",
        code: `
          import { Schema } from "effect"

          export const Page = Schema.Struct({ id: Schema.String })
        `,
        flags: SchemaSuffixLint
      }),
      RuleExample.make({
        title: "a mapper in a make file",
        file: "packages/x/src/feature/user/user.make.ts",
        code: `
          const toUser = ({ name }: { readonly name: string }) => ({ name })

          export const make = () => toUser({ name: "Ada" })
        `,
        flags: MappersInMapFilesLint
      })
    ]
  }),
  linting: [PrefixLint, MappersInMapFilesLint, SchemaSuffixLint]
})
