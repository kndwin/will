import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { PureFileKind } from "./pure.rule-file-kind.ts"
import { PureMapFileKind } from "./pure-map.rule-file-kind.ts"
import { PurePredicateFileKind } from "./pure-predicate.rule-file-kind.ts"
import { NoAmbientLint } from "./no-ambient.rule-lint.ts"
import { NoNondeterminismLint } from "./no-nondeterminism.rule-lint.ts"
import { NoModuleStateLint } from "./no-module-state.rule-lint.ts"
import { NoTopLevelStatementsLint } from "./no-top-level-statements.rule-lint.ts"
import { NoComponentLint } from "./no-component.rule-lint.ts"
import { OnlyFunctionsLint } from "./only-functions.rule-lint.ts"
import { ObjectInputLint } from "./object-input.rule-lint.ts"
import { HelperNamesLint } from "./helper-names.rule-lint.ts"
import { SchemaInputLint } from "./schema-input.rule-lint.ts"
import { ColocatedTestLint } from "./colocated-test.rule-lint.ts"

export const PureFilesRule = Rule.make({
  id: "pure-files",
  description: RuleDescription.make({
    title: "Pure files",
    category: "File kinds",
    summary:
      "A `*.pure.ts`, `*.pure.map.ts` or `*.pure.predicate.ts` holds pure functions: importing it does nothing, and its functions give the same output for the same input.",
    table: {
      head: ["file", "holds", "named"],
      rows: [
        ["`*.pure.ts`", "getters and composers", "`get…`, `compose…`"],
        ["`*.pure.map.ts`", "mappers: conversions from one representation to another", "`mapXToY`"],
        ["`*.pure.predicate.ts`", "predicates", "`is…`, `has…`, `should…`"]
      ]
    },
    points: [
      "Every file kind declared with `pure: true` is a data module and follows the same no-effects lints: here, `*.make.ts`, `*.schema.ts`, `*.constant.ts`, and any kind a local rule declares pure. A `*.make.ts` may return an Effect, a Stream or a Layer; it never runs one.",
      "A pure file exports functions and types only. Plain values go in a `*.constant.ts` (`constant-files`), and Schemas in a `*.schema.ts` (`schema-files`).",
      "Every pure file has a colocated test named after it: `x.pure.ts` → `x.pure.test.ts`, `x.pure.map.ts` → `x.pure.map.test.ts` (`test-files`). Naming is checked by `function-names`.",
      "Allowed: exported `const` functions and types; private constants and helpers; imports of other data modules and `effect`. A private helper is written like an export: one object parameter, and a name from the same list.",
      "Not allowed in a data module: ambient globals (`window`, `document`, `navigator`, `localStorage`, `sessionStorage`, `fetch`, `console`, `process`, `globalThis`; `no-ambient`); non-determinism (`Math.random()`, `Date.now()`, `new Date()`; `no-nondeterminism`); module state (a top-level `let` or `var`; `no-module-state`); statements that run on import (`no-top-level-statements`); a UI component definition such as `Html.component({ … })` (`no-component`).",
      "Effects run in a `*.build.ts`, in a service, in the Effects a `*.make.ts` returns, or in an app's `main.ts`."
    ],
    sections: [
      {
        heading: "Inputs: one object, typed by a Schema",
        paragraphs: [
          "Every function at the top of the file, exported or private, takes one object parameter (`object-input`). An exported function's input type comes from a Schema in a `*.schema.ts` or a package's schema export (`schema-input`): either `typeof XSchema.Type`, or a type alias the schema module exports.",
          "The Schema is the input's type; nothing is decoded per call. Code at a boundary can decode with it.",
          "A generic function (`<A>({ values }: { readonly values: ReadonlyArray<A> })`) can't have a Schema input, so it only needs the single object parameter. A private helper's input may be typed inline, and it is named `get…`, `compose…`, `is…`, `has…`, `should…` or `mapXToY` (`helper-names`). Callbacks and functions nested inside another are exempt."
        ]
      }
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/double/double.pure.ts",
        code: `
          import type { GetDoubleInputSchema } from "./double.schema.ts"

          const factor = 2
          export const getDouble = ({ value }: typeof GetDoubleInputSchema.Type) => value * factor
          export const getFirst = <A>({ values }: { readonly values: ReadonlyArray<A> }) => values[0]
        `
      }),
      RuleExample.make({
        title: "an input type aliased in the schema file",
        file: "packages/x/src/feature/double/double.pure.ts",
        code: `
          import type { GetDoubleInput } from "./double.schema.ts"

          export const getDouble = ({ value }: GetDoubleInput) => value * 2
        `
      }),
      RuleExample.make({
        title: "positional parameters",
        file: "packages/x/src/feature/sum/sum.pure.ts",
        code: `
          import type { GetSumInputSchema } from "./sum.schema.ts"

          export const getSum = (a: number, b: number) => a + b
          export const getTotal = ({ values }: typeof GetSumInputSchema.Type) => values.length
        `,
        flags: ObjectInputLint
      }),
      RuleExample.make({
        title: "a private helper, written like an export",
        file: "packages/x/src/feature/total/total.pure.ts",
        code: `
          import type { GetTotalInputSchema } from "./total.schema.ts"

          const getTaxed = ({ amount, rate }: { readonly amount: number; readonly rate: number }) => amount * (1 + rate)

          export const getTotal = ({ amount }: typeof GetTotalInputSchema.Type) => getTaxed({ amount, rate: 0.1 })
        `
      }),
      RuleExample.make({
        title: "a private helper with positional parameters",
        file: "packages/x/src/feature/total/total.pure.ts",
        code: `
          import type { GetTotalInputSchema } from "./total.schema.ts"

          const getTaxed = (amount: number, rate: number) => amount * (1 + rate)

          export const getTotal = ({ amount }: typeof GetTotalInputSchema.Type) => getTaxed(amount, 0.1)
        `,
        flags: ObjectInputLint
      }),
      RuleExample.make({
        title: "a private helper named off the list",
        file: "packages/x/src/feature/total/total.pure.ts",
        code: `
          import type { GetTotalInputSchema } from "./total.schema.ts"

          const taxed = ({ amount }: { readonly amount: number }) => amount * 1.1

          export const getTotal = ({ amount }: typeof GetTotalInputSchema.Type) => taxed({ amount })
        `,
        flags: HelperNamesLint
      }),
      RuleExample.make({
        title: "an inline input type",
        file: "packages/x/src/feature/double/double.pure.ts",
        code: `export const getDouble = ({ value }: { readonly value: number }) => value * 2`,
        flags: SchemaInputLint
      }),
      RuleExample.make({
        title: "exports a value",
        file: "packages/x/src/feature/size/size.pure.ts",
        code: `
          export const sizes = ["sm", "md"] as const
          export const getFirst = () => sizes[0]
        `,
        flags: OnlyFunctionsLint
      }),
      RuleExample.make({
        title: "reads a global",
        file: "packages/x/src/feature/log/log.pure.ts",
        code: `
          import type { GetLogInputSchema } from "./log.schema.ts"

          export const getLog = ({ text }: typeof GetLogInputSchema.Type) => console.log(text)
        `,
        flags: NoAmbientLint
      }),
      RuleExample.make({
        title: "non-determinism",
        file: "packages/x/src/feature/stamp/stamp.pure.ts",
        code: `export const getStamp = () => Date.now()`,
        flags: NoNondeterminismLint
      }),
      RuleExample.make({
        title: "non-determinism in a make file",
        file: "packages/x/src/feature/clock/clock.make.ts",
        code: `export const make = () => new Date()`,
        flags: NoNondeterminismLint
      }),
      RuleExample.make({
        title: "module state",
        file: "packages/x/src/feature/count/count.pure.ts",
        code: `
          let count = 0
          export const getNext = () => count + 1
        `,
        flags: NoModuleStateLint
      }),
      RuleExample.make({
        title: "a statement that runs on import",
        file: "packages/x/src/feature/size/size.constant.ts",
        code: `
          export const sizes: Array<string> = []
          sizes.push("sm")
        `,
        flags: NoTopLevelStatementsLint
      }),
      RuleExample.make({
        title: "a component",
        file: "packages/x/src/feature/card/card.pure.ts",
        code: `
          import { Html } from "@effect/ui/html"

          export const Card = Html.component({ name: "Card" })
        `,
        flags: NoComponentLint
      }),
      RuleExample.make({
        title: "tested",
        files: ["packages/x/src/feature/half/half.pure.ts", "packages/x/src/feature/half/half.pure.test.ts"]
      }),
      RuleExample.make({
        title: "no test next to it",
        files: ["packages/x/src/feature/half/half.pure.ts"],
        flags: ColocatedTestLint
      })
    ]
  }),
  fileKinds: [PureFileKind, PureMapFileKind, PurePredicateFileKind],
  linting: [
    NoAmbientLint,
    NoNondeterminismLint,
    NoModuleStateLint,
    NoTopLevelStatementsLint,
    NoComponentLint,
    OnlyFunctionsLint,
    ObjectInputLint,
    HelperNamesLint,
    SchemaInputLint,
    ColocatedTestLint
  ]
})
