import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ComponentFileKind = RuleFileKind.make({
  suffix: ".component.ts",
  exports: { functions: /^([A-Z]\w*|on[A-Z]\w*)$/, expected: "a PascalCase component, or on… for a handler" }
})
