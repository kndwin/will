import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ReactionHandlerFileKind = RuleFileKind.make({
  suffix: ".reaction-handler.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*ReactionHandler$/, expected: "…ReactionHandler" }
})
