import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ShapeSourceFileKind = RuleFileKind.make({
  suffix: ".shape-source.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*ShapeSource$/, expected: "…ShapeSource" }
})
