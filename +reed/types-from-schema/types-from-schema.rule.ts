import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { NoPlainShapesLint } from "./no-plain-shapes.rule-lint.ts"

export const TypesFromSchemaRule = Rule.make({
  id: "types-from-schema",
  description: RuleDescription.make({
    title: "Types from Schemas",
    category: "Code style",
    summary:
      "A data shape is declared once, as a Schema, and its type is derived from it: `typeof PageSchema.Type`, or a `type Page = typeof PageSchema.Type` next to the Schema.",
    points: [
      "So in `src/`, outside `*.schema.ts`, there are no plain `interface X { … }` or `type X = { … }` object shapes (`no-plain-shapes`). Declare the Schema in a `*.schema.ts` (`schema-files`) and use its type.",
      "Unions of literals are Schemas too (`Schema.Literals([...])`); the rule doesn't check them, but the code follows it."
    ],
    sections: [
      {
        heading: "Types that stay plain",
        paragraphs: [
          "Some types are not data and can't be Schemas. These stay plain types:",
          "generic types: `Box<A>`, `Table<Name, Columns>`;",
          "types with functions or methods: `Collection<Row>` (`insert`, `update`, `delete`);",
          "type-level helpers: computed keys, indexed access, conditional and mapped types, and instances of other generic types (`Meta<P, K>`);",
          "interfaces that `extends` another type;",
          "recursive shapes, which are declared next to their Schema in the `*.schema.ts`.",
          "Tests (`*.test.ts`, `*.test-d.ts`) and declaration files (`*.d.ts`) are exempt."
        ]
      }
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/page/page.make.ts",
        code: `
          import type { PageSchema } from "./page.schema.ts"

          export interface Renderable {
            readonly render: (page: typeof PageSchema.Type) => string
          }
          export interface Box<A> {
            readonly value: A
          }
          export const make = (page: typeof PageSchema.Type): Box<typeof PageSchema.Type> => ({ value: page })
        `
      }),
      RuleExample.make({
        title: "a plain data shape",
        file: "packages/x/src/feature/page/page.constant.ts",
        code: `
          export interface Page {
            readonly id: string
            readonly title: string
          }
          export const home: Page = { id: "home", title: "Home" }
        `,
        flags: NoPlainShapesLint
      })
    ]
  }),
  linting: [NoPlainShapesLint]
})
