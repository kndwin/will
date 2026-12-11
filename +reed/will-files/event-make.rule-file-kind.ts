import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const EventMakeFileKind = RuleFileKind.make({
  suffix: ".event.make.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Event$/, expected: "…Event" }
})
