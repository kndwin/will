import * as RuleLint from "@kndwin/reed/RuleLint"

const isClassName = (node: any): boolean =>
  (node?.type === "Literal" && node.value === "class") ||
  (node?.type === "TemplateLiteral" && node.quasis?.length === 1 && node.quasis[0]?.value?.cooked === "class")

const isClassCall = (node: any): boolean =>
  node.callee.type === "MemberExpression" &&
  node.callee.property.type === "Identifier" &&
  (node.callee.property.name === "class" || (node.callee.property.name === "attr" && isClassName(node.arguments[0])))

export const RawClassLint = RuleLint.make({
  id: "raw-class",
  message: "No class names in a view: a Weft component from platform/ui applies its recipe's classes.",
  check: ({ report }) => ({
    CallExpression: (node) => {
      if (isClassCall(node)) {
        report(node)
      }
    }
  })
})
