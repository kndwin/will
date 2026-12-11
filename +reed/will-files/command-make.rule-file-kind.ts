import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const CommandMakeFileKind = RuleFileKind.make({
  suffix: ".command.make.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Command$/, expected: "…Command" }
})
