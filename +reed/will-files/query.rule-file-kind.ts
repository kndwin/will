import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const QueryFileKind = RuleFileKind.make({
  suffix: ".query.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Query$/, expected: "…Query" }
})
