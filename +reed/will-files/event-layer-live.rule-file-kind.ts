import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const EventLayerLiveFileKind = RuleFileKind.make({
  suffix: ".event.layer.live.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*EventHandler$/, expected: "…EventHandler" }
})
