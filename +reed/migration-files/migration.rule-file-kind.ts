import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const MigrationFileKind = RuleFileKind.make({
  suffix: ".migration.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Migration$/, expected: "…Migration" }
})
