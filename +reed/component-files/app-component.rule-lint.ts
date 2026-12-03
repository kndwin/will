import * as RuleLint from "@kndwin/reed/RuleLint"

export const AppComponentLint = RuleLint.make({
  id: "app-component",
  message: "An app's *.component.ts exports an Html.component, and makes it from its definition.",
  pattern: {
    kind: "program",
    not: {
      has: {
        stopBy: "end",
        any: [{ pattern: "$HTML.component({ $$$ })" }, { pattern: "$DEF.make({ $$$ })" }]
      }
    }
  }
})
