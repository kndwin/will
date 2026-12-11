import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ReactionMakeFileKind = RuleFileKind.make({
  suffix: ".reaction.make.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Reaction$/, expected: "…Reaction" }
})
