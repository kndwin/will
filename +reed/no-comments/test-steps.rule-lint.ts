import * as RuleLint from "@kndwin/reed/RuleLint"

const step = /^ (Arrange|Act|Assert)$/

export const TestStepsLint = RuleLint.make({
  id: "test-steps",
  message: "`// Arrange`, `// Act` and `// Assert` mark the steps of a test, so they only appear in *.test.ts files.",
  check: ({ filename, comments, report }) => {
    if (/\.test\.tsx?$/.test(filename)) {
      return {}
    }
    return {
      Program: (node) => {
        for (const comment of comments().filter((c) => step.test(c.value))) {
          report(node, `\`//${comment.value}\` is a test step outside a *.test.ts.`)
        }
      }
    }
  }
})
