import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const EventHandlerFileKind = RuleFileKind.make({
  suffix: ".event-handler.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*EventHandler$/, expected: "…EventHandler" }
})
