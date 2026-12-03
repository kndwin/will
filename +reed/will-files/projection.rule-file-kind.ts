import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ProjectionFileKind = RuleFileKind.make({
  suffix: ".projection.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Projection$/, expected: "…Projection" }
})
