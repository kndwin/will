import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const CommandLayerLiveFileKind = RuleFileKind.make({
  suffix: ".command.layer.live.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*CommandHandler$/, expected: "…CommandHandler" }
})
