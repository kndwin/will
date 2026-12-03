import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const RouteFileKind = RuleFileKind.make({
  suffix: ".route.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Route$/, expected: "…Route" }
})
