import * as RuleLint from "@kndwin/reed/RuleLint"

export const NoTopLevelStatementsLint = RuleLint.make({
  id: "no-top-level-statements",
  message: "Top-level statements run on import: importing a data file does nothing.",
  check: ({ kind, report }) => {
    if (kind?.pure !== true) {
      return {}
    }
    return {
      ExpressionStatement: (node) => {
        if (node.parent?.type === "Program" && !node.directive) {
          report(node)
        }
      }
    }
  }
})
