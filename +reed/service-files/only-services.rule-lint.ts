import * as RuleLint from "@kndwin/reed/RuleLint"

const getRoot = (node: any): string | undefined => {
  if (node?.type === "Identifier") {
    return node.name
  }
  if (node?.type === "MemberExpression") {
    return getRoot(node.object)
  }
  if (node?.type === "CallExpression") {
    return getRoot(node.callee)
  }
  return undefined
}

export const OnlyServicesLint = RuleLint.make({
  id: "only-services",
  message: "A *.service.ts exports Context.Service classes only: put the layer on the class as a static.",
  check: ({ report }) => ({
    ExportNamedDeclaration: (node) => {
      const d = node.declaration
      if (d === null || d === undefined || d.type.startsWith("TS")) {
        return
      }
      if (d.type !== "ClassDeclaration" || getRoot(d.superClass) !== "Context") {
        report(node)
      }
    }
  })
})
