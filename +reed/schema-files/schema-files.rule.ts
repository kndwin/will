import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { SchemaFileKind } from "./schema.rule-file-kind.ts"
import { OnlySchemasLint } from "./only-schemas.rule-lint.ts"
import { ImportsLint } from "./imports.rule-lint.ts"

export const SchemaFilesRule = Rule.make({
  id: "schema-files",
  description: RuleDescription.make({
    title: "Schema files",
    category: "File kinds",
    summary:
      "A `*.schema.ts` holds Schemas: the shapes of data, built with `Schema.*`, `Model.*`, or `UiSchema.*` (from `@effect/ui`) for a component's messages. Data types come from them: `typeof XSchema.Type`.",
    points: [
      "Exported Schemas are named `…Schema` (`function-names/schema-suffix`). A type may sit next to its Schema: `export type Size = typeof SizeSchema.Type`.",
      'Schema classes count as Schemas and are named for what they are: errors (`class NotFound extends Schema.TaggedError<NotFound>()(…)`) and models (`class Todo extends Model.Class<Todo>("Todo")(…)`).',
      "Exports are Schemas, Schema classes and types only (`only-schemas`). A recursive shape is declared as a type next to its Schema. A function goes in a `*.pure.ts`; a plain value in a `*.constant.ts`.",
      "Imports come from `effect` (and `effect/*`), `@effect/ui`, another `*.schema.ts`, a `*.route.ts` (a route is a Schema, so a model can hold one), or a package's schema export, named `…-schema`, `…Schema` or `schema` (`imports`). A schema never pulls in runtime or UI code.",
      "Exported functions in a `*.pure.ts` take their input as one of these Schema types (`pure-files`).",
      "It is a data module, so `pure-files` applies. It has no logic of its own, so it needs no test; the code that decodes with it is tested."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/size/size.schema.ts",
        code: `
          import { Schema } from "effect"

          export const SizeSchema = Schema.Literals(["sm", "md"]).pipe(Schema.annotate({ title: "Size" }))
          export type Size = typeof SizeSchema.Type
          export const PointSchema = Schema.Struct({ x: Schema.Number, y: Schema.Number })
        `
      }),
      RuleExample.make({
        title: "an error class",
        file: "packages/x/src/feature/cart/cart.schema.ts",
        code: `
          import { Schema } from "effect"

          export class CartNotFound extends Schema.TaggedError<CartNotFound>()("CartNotFound", {
            id: Schema.String
          }) {}
        `
      }),
      RuleExample.make({
        title: "a package's schema export",
        file: "packages/x/src/feature/theme/theme.schema.ts",
        code: `
          import { Schema } from "effect"
          import { ToneSchema } from "@acme/design/tone-schema"

          export const ThemeSchema = Schema.Struct({ tone: ToneSchema })
        `
      }),
      RuleExample.make({
        title: "not a Schema",
        file: "packages/x/src/feature/size/size.schema.ts",
        code: `
          import { Schema } from "effect"

          export const SizeSchema = Schema.Literals(["sm", "md"])
          export const sizes = ["sm", "md"] as const
        `,
        flags: OnlySchemasLint
      }),
      RuleExample.make({
        title: "a function",
        file: "packages/x/src/feature/size/size.schema.ts",
        code: `
          import { Schema } from "effect"

          export const decodeSize = Schema.decodeUnknownSync(Schema.Literals(["sm", "md"]))
          export const isSmall = (s: string) => s === "sm"
        `,
        flags: OnlySchemasLint
      }),
      RuleExample.make({
        title: "imports runtime code",
        file: "packages/x/src/feature/config/config.schema.ts",
        code: `
          import { Schema } from "effect"
          import { loadConfig } from "./config.build.ts"

          export const ConfigSchema = Schema.Struct({ url: Schema.String })
        `,
        flags: ImportsLint
      })
    ]
  }),
  fileKinds: [SchemaFileKind],
  appliesTo: [SchemaFileKind],
  linting: [OnlySchemasLint, ImportsLint]
})
