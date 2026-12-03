import * as RuleLint from "@kndwin/reed/RuleLint"

const isTopLevel = (node: any): boolean => node.parent?.type === "Program" || node.parent?.parent?.type === "Program"

export const NoModuleStateLint = RuleLint.make({
  id: "no-module-state",
  message: "A top-level `let` or `var` is module state: use `const`.",
  check: ({ kind, report }) => {
    if (kind?.pure !== true) {
      return {}
    }
    return {
      VariableDeclaration: (node) => {
        if (isTopLevel(node) && node.kind !== "const") {
          report(node, `Top-level \`${node.kind}\` is module state: use const.`)
        }
      }
    }
  }
})
