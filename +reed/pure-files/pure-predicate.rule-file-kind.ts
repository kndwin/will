import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const PurePredicateFileKind = RuleFileKind.make({
  suffix: ".pure.predicate.ts",
  pure: true,
  tested: "colocated",
  exports: { functions: /^(is|has|should)[A-Z]/, expected: "is…, has… or should…" }
})
