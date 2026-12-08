import * as RuleLint from "@kndwin/reed/RuleLint"

const allowed = /^(get|compose|is|has|should)[A-Z]|^map[A-Z]\w*To[A-Z]/

const isFunction = (node: any) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression"

const getPrivateFunctionNames = (node: any): ReadonlyArray<string> => {
  if (node.type === "VariableDeclaration") {
    return node.declarations.filter((v: any) => isFunction(v.init)).map((v: any) => String(v.id?.name ?? ""))
  }
  if (node.type === "FunctionDeclaration") {
    return [String(node.id?.name ?? "")]
  }
  return []
}

export const HelperNamesLint = RuleLint.make({
  id: "helper-names",
  message:
    "A private helper in a pure file is named like a pure function: get…, compose…, is…, has…, should… or mapXToY.",
  check: ({ kind, report }) => {
    if (kind?.tested !== "colocated") {
      return {}
    }
    return {
      Program: (program) => {
        for (const node of program.body ?? []) {
          for (const name of getPrivateFunctionNames(node)) {
            if (!allowed.test(name)) {
              report(node, `\`${name}\` is named get…, compose…, is…, has…, should… or mapXToY.`)
            }
          }
        }
      }
    }
  }
})
