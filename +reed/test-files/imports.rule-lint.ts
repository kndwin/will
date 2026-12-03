import * as RuleLint from "@kndwin/reed/RuleLint"

export const ImportsLint = RuleLint.make({
  id: "imports",
  message: "Tests import describe, it, assert and layer from @effect/vitest, not vitest.",
  pattern: { kind: "import_statement", has: { field: "source", regex: "^[\"']vitest[\"']$" } }
})
