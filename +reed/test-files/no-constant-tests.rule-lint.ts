import * as RuleLint from "@kndwin/reed/RuleLint"

export const NoConstantTestsLint = RuleLint.make({
  id: "no-constant-tests",
  message:
    "Constants and Schemas have no logic to test. Test the functions that use them, and don't import values from *.constant.ts or *.schema.ts.",
  pattern: {
    kind: "import_statement",
    not: { regex: "^import type" },
    has: { field: "source", regex: "\\.(constant|schema)\\.ts[\"']$" }
  }
})
