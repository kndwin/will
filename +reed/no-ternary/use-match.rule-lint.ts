import * as RuleLint from "@kndwin/reed/RuleLint"

export const NoTernaryLint = RuleLint.make({
  id: "use-match",
  message: "No ternaries. Branch with Match from effect.",
  builtin: "no-ternary"
})
