import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ShapeFileKind = RuleFileKind.make({
  suffix: ".shape.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Shape$/, expected: "…Shape" }
})
