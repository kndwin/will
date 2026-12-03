import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const CommandFileKind = RuleFileKind.make({
  suffix: ".command.ts",
  exports: { all: /^[A-Z]\w*Command$/, expected: "…Command" }
})
