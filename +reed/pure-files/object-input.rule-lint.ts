import * as RuleLint from "@kndwin/reed/RuleLint"

const isFunction = (node: any) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression"

const getFunctions = (node: any): ReadonlyArray<{ readonly name: string; readonly fn: any }> => {
  const d = (node.type === "ExportNamedDeclaration" && node.declaration) || node
  if (d?.type === "VariableDeclaration") {
    return d.declarations
      .filter((v: any) => isFunction(v.init))
      .map((v: any) => ({ name: v.id?.name ?? "", fn: v.init }))
  }
  if (d?.type === "FunctionDeclaration") {
    return [{ name: d.id?.name ?? "", fn: d }]
  }
  return []
}

export const ObjectInputLint = RuleLint.make({
  id: "object-input",
  message: "A pure file's function takes one object parameter, whether it is exported or a private helper.",
  check: ({ kind, report }) => {
    if (kind?.tested !== "colocated") {
      return {}
    }
    return {
      Program: (program) => {
        for (const node of program.body ?? []) {
          for (const { name, fn } of getFunctions(node)) {
            if (fn.params.length !== 1 || fn.params[0].type !== "ObjectPattern") {
              report(fn, `\`${name}\` takes one object parameter: ${name}({ … }).`)
            }
          }
        }
      }
    }
  }
})
