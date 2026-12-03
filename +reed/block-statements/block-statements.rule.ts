import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { CurlyLint } from "./curly.rule-lint.ts"

export const BlockStatementsRule = Rule.make({
  id: "block-statements",
  description: RuleDescription.make({
    title: "Block statements",
    category: "Code style",
    summary: "An `if` or `else` body is always a block, even when it's one statement.",
    points: [
      "One shape for every branch, so adding a second statement never changes the first, and the formatter never has to decide between one line and three.",
      "`else if` chains are fine; each body is still a block.",
      "`oxlint --fix` with `curly` adds the braces."
    ],
    examples: [
      RuleExample.make({
        code: `
          export const run = (done: boolean) => {
            if (done) {
              return 1
            }
            return 0
          }
        `
      }),
      RuleExample.make({
        title: "else if",
        code: `
          export const run = (a: boolean, b: boolean) => {
            if (a) {
              return 1
            } else if (b) {
              return 2
            }
            return 0
          }
        `
      }),
      RuleExample.make({
        title: "an inline else",
        code: `
          export const getLabel = (done: boolean) => {
            if (done) {
              return "Done"
            } else return "Todo"
          }
        `,
        flags: CurlyLint
      }),
      RuleExample.make({
        title: "an inline if",
        code: `
          export const run = (done: boolean) => {
            if (done) return 1
            return 0
          }
        `,
        flags: CurlyLint
      })
    ]
  }),
  linting: [CurlyLint]
})
