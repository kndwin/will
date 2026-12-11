import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ReactionLayerLiveFileKind = RuleFileKind.make({
  suffix: ".reaction.layer.live.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*ReactionHandler$/, expected: "…ReactionHandler" }
})
