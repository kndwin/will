import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const TableFileKind = RuleFileKind.make({
  suffix: ".table.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Table$/, expected: "…Table" }
})
