import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const ViewFileKind = RuleFileKind.make({
  suffix: ".view.ts",
  pure: true,
  exports: { all: /^(view|head|[A-Z]\w*)$/, expected: "view, head, or a PascalCase fragment" }
})
