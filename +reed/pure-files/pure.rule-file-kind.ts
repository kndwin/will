import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const PureFileKind = RuleFileKind.make({
  suffix: ".pure.ts",
  pure: true,
  tested: "colocated",
  exports: { functions: /^(get|compose)[A-Z]/, expected: "get… or compose…" }
})
