import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const CollectionQueryFileKind = RuleFileKind.make({
  suffix: ".collection-query.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*CollectionQuery$/, expected: "…CollectionQuery" }
})
