import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ModuleFileKind = RuleFileKind.make({
  suffix: ".module.ts",
  pure: true,
  exports: { all: /^[A-Z]\w*Module$/, expected: "…Module" }
})
