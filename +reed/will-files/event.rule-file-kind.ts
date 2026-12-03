import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const EventFileKind = RuleFileKind.make({
  suffix: ".event.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Events$/, expected: "…Events" }
})
