import * as RuleLint from "@kndwin/reed/RuleLint"

const isStyleName = (node: any): boolean =>
  (node?.type === "Literal" && node.value === "style") ||
  (node?.type === "TemplateLiteral" && node.quasis?.length === 1 && node.quasis[0]?.value?.cooked === "style")

export const InlineStyleLint = RuleLint.make({
  id: "inline-style",
  message: "No inline styles in a view: style the element with a Weft component from platform/ui.",
  check: ({ report }) => ({
    CallExpression: (node) => {
      const callee = node.callee
      if (
        callee.type === "MemberExpression" &&
        callee.property.type === "Identifier" &&
        callee.property.name === "attr" &&
        isStyleName(node.arguments[0])
      ) {
        report(node)
      }
    }
  })
})
