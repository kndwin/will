import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { RecordCastLint } from "./record.rule-lint.ts"

export const NoRecordCastsRule = Rule.make({
  id: "no-record-casts",
  description: RuleDescription.make({
    title: "No record casts",
    category: "Code style",
    summary:
      "Code never writes `value as Record<string, unknown>` (or its `Readonly` form) to read a field. The cast tells the compiler the value is a plain object without checking, so a wrong guess fails at runtime as `undefined`.",
    table: {
      head: ["instead of", "write"],
      rows: [
        [
          "`(row as Record<string, unknown>)[field]`",
          "`Predicate.hasProperty(row, field) && row[field]`, or a `Match` on it"
        ],
        [
          "`payload as Record<string, unknown>`",
          "`Schema.decodeUnknownEffect(Schema.Record(Schema.String, Schema.Unknown))`"
        ],
        [
          "comparing a patch with a row through a cast",
          "`Equal.equals(row[field], value)` after `Predicate.hasProperty`"
        ]
      ]
    },
    examples: [
      RuleExample.make({
        code: `
          import { Predicate } from "effect"

          export const getId = (value: unknown) => (Predicate.hasProperty(value, "id") && value.id) || undefined
        `
      }),
      RuleExample.make({
        title: "a cast to read a field",
        code: `export const getTitle = (row: unknown) => (row as Record<string, unknown>)["title"]`,
        flags: RecordCastLint
      }),
      RuleExample.make({
        title: "the Readonly form",
        code: `export const getTitle = (row: unknown) => (row as Readonly<Record<string, unknown>>)["title"]`,
        flags: RecordCastLint
      })
    ]
  }),
  linting: [RecordCastLint]
})
