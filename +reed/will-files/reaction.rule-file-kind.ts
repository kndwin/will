import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ReactionFileKind = RuleFileKind.make({
  suffix: ".reaction.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Reaction$/, expected: "…Reaction" }
})
