import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const CollectionFileKind = RuleFileKind.make({
  suffix: ".collection.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Collection$/, expected: "…Collection" }
})
