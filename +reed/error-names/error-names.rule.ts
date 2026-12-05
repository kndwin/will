import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ErrorSuffixLint } from "./error-suffix.rule-lint.ts"

export const ErrorNamesRule = Rule.make({
  id: "error-names",
  description: RuleDescription.make({
    title: "Error names",
    category: "Code style",
    summary:
      "Every error class ends in `Error` and names the one thing that went wrong. Its fields say which thing, so whoever catches it can decide what to do without reading a message.",
    table: {
      head: ["instead of", "write"],
      rows: [
        ["`InvoiceNotOpen`", "`InvoiceNotOpenError`"],
        [
          "`InvoiceRejected { reason }`",
          "`InvoiceCustomerMissingError`, `InvoiceTotalInvalidError`, `InvoiceAlreadyExistsError`"
        ],
        ["`LoadFailed { reason }`", "`LoadFailedError`, and the text where it is matched"]
      ]
    },
    points: [
      "A class that extends `Schema.TaggedError`, `Schema.TaggedErrorClass`, `Data.TaggedError` or `Data.Error` ends in `Error` (`error-suffix`).",
      "Its tag is its name, so `Effect.catchTags` and `Match.valueTags` read the same as the class.",
      "One class per cause. An error with a `reason: string` is several errors in one: split it, and give each the ids of what it is about.",
      "Where several can happen, name the set as a union in the `*.schema.ts`: `IssueInvoiceErrorSchema = Schema.Union([…])`.",
      "The words a person reads are written where the error is matched, not carried in the error."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/shared/src/feature/invoice/invoice.schema.ts",
        code: `
          import { Schema } from "effect"

          export class InvoiceTotalInvalidError extends Schema.TaggedError<InvoiceTotalInvalidError>()(
            "InvoiceTotalInvalidError",
            { invoiceId: Schema.String, total: Schema.Number }
          ) {}

          export class InvoiceAlreadyExistsError extends Schema.TaggedError<InvoiceAlreadyExistsError>()(
            "InvoiceAlreadyExistsError",
            { invoiceId: Schema.String }
          ) {}

          export const IssueInvoiceErrorSchema = Schema.Union([InvoiceTotalInvalidError, InvoiceAlreadyExistsError])
        `
      }),
      RuleExample.make({
        title: "a name that doesn't end in Error",
        file: "apps/x/shared/src/feature/invoice/invoice.schema.ts",
        code: `
          import { Schema } from "effect"

          export class InvoiceRejected extends Schema.TaggedError<InvoiceRejected>()("InvoiceRejected", {
            reason: Schema.String
          }) {}
        `,
        flags: ErrorSuffixLint
      }),
      RuleExample.make({
        title: "a tag that isn't the class's name",
        file: "apps/x/shared/src/feature/invoice/invoice.schema.ts",
        code: `
          import { Schema } from "effect"

          export class InvoiceNotOpenError extends Schema.TaggedError<InvoiceNotOpenError>()("InvoiceNotOpen", {
            invoiceId: Schema.String
          }) {}
        `,
        flags: ErrorSuffixLint
      })
    ]
  }),
  linting: [ErrorSuffixLint]
})
