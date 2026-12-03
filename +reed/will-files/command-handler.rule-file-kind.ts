import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const CommandHandlerFileKind = RuleFileKind.make({
  suffix: ".command-handler.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*CommandHandler$/, expected: "…CommandHandler" }
})
