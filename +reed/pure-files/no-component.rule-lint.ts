import * as RuleLint from "@kndwin/reed/RuleLint"

const isComponentCall = (node: any): boolean =>
  node.callee?.type === "MemberExpression" &&
  node.callee.property?.name === "component" &&
  node.arguments?.length === 1 &&
  node.arguments[0]?.type === "ObjectExpression"

export const NoComponentLint = RuleLint.make({
  id: "no-component",
  message: "A UI component isn't data: define it in a component file, not a data module.",
  check: ({ kind, report }) => {
    if (kind?.pure !== true) {
      return {}
    }
    return {
      CallExpression: (node) => {
        if (isComponentCall(node)) {
          report(node)
        }
      }
    }
  }
})
