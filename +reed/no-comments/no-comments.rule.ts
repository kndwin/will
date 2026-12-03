import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { AnyCommentLint } from "./any-comment.rule-lint.ts"
import { TestStepsLint } from "./test-steps.rule-lint.ts"

export const NoCommentsRule = Rule.make({
  id: "no-comments",
  description: RuleDescription.make({
    title: "No comments",
    category: "Code style",
    summary: "Source files have no comments: not `//`, not `/* */`, not JSDoc.",
    points: [
      "Explain with names: a well-named function or type says what a comment would.",
      "The why of a convention belongs in its rule in `+reed/`, where it is documented and enforced. Design notes belong in the README.",
      "This covers lint-disable comments too, so a check can't be switched off in place.",
      "Two exceptions: `// @ts-expect-error` in type tests, where the comment is the assertion; and `// Arrange`, `// Act`, `// Assert` in `*.test.ts` files (`test-files`)."
    ],
    sections: [
      {
        heading: "Checked twice",
        paragraphs: [
          "`any-comment` is an ast-grep pattern, run by `reed check`, so an `oxlint-disable` comment can't silence it, and it is itself a comment. `test-steps` runs in oxlint too, and keeps the test-step comments inside tests."
        ]
      }
    ],
    examples: [
      RuleExample.make({ code: `export const double = (n: number) => n * 2` }),
      RuleExample.make({
        title: "type-test assertion",
        code: `
          // @ts-expect-error
          export const n: number = "not a number"
        `
      }),
      RuleExample.make({
        title: "test steps in a test",
        file: "packages/x/src/feature/add/add.pure.test.ts",
        code: `
          import { assert, it } from "@effect/vitest"

          it("adds", () => {
            // Arrange
            const a = 1
            // Act
            const sum = a + 1
            // Assert
            assert.strictEqual(sum, 2)
          })
        `
      }),
      RuleExample.make({
        title: "test steps outside a test",
        code: `
          // Arrange
          export const n = 1
        `,
        flags: TestStepsLint
      }),
      RuleExample.make({
        title: "line comment",
        code: `
          // doubles a number
          export const double = (n: number) => n * 2
        `,
        flags: AnyCommentLint
      }),
      RuleExample.make({
        title: "JSDoc",
        code: `
          /** Doubles a number. */
          export const double = (n: number) => n * 2
        `,
        flags: AnyCommentLint
      })
    ]
  }),
  linting: [AnyCommentLint, TestStepsLint]
})
