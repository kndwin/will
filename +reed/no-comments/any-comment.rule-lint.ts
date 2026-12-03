import * as RuleLint from "@kndwin/reed/RuleLint"

const allowed = ["^//\\s*@ts-expect-error", "^// (Arrange|Act|Assert)$"]

export const AnyCommentLint = RuleLint.make({
  id: "any-comment",
  message: "No comments. Name things clearly, or write it in a rule in +reed/.",
  pattern: { kind: "comment", not: { any: allowed.map((regex) => ({ regex })) } }
})
