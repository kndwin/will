import * as RuleLint from "@kndwin/reed/RuleLint"

const isFunction = (node: any) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression"

export const NoFunctionsLint = RuleLint.make({
  id: "no-functions",
  message: "A *.constant.ts exports values, not functions or classes: move this to a *.pure.ts.",
  check: ({ report }) => ({
    ExportNamedDeclaration: (node) => {
      const d = node.declaration
      if (d?.type === "FunctionDeclaration" || d?.type === "ClassDeclaration") {
        report(node)
      } else if (d?.type === "VariableDeclaration" && d.declarations.some((v: any) => isFunction(v.init))) {
        report(node)
      }
    }
  })
})
