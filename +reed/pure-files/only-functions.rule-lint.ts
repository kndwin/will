import * as RuleLint from "@kndwin/reed/RuleLint"

const isFunction = (node: any) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression"

export const OnlyFunctionsLint = RuleLint.make({
  id: "only-functions",
  message: "A pure file exports only functions and types: constants go in a *.constant.ts, Schemas in a *.schema.ts.",
  check: ({ kind, report }) => {
    if (kind?.tested !== "colocated") {
      return {}
    }
    return {
      ExportNamedDeclaration: (node) => {
        const d = node.declaration
        if (d?.type === "ClassDeclaration") {
          report(node)
        } else if (d?.type === "VariableDeclaration" && !d.declarations.every((v: any) => isFunction(v.init))) {
          report(node)
        }
      }
    }
  }
})
