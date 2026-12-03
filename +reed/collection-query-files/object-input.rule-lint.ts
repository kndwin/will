import * as RuleLint from "@kndwin/reed/RuleLint"

const isFunction = (node: any) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression"

const getExportedFunctions = (node: any): ReadonlyArray<{ readonly name: string; readonly fn: any }> => {
  const d = node.declaration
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
  message: "A collection query takes the collections it reads as one object parameter.",
  check: ({ report }) => ({
    ExportNamedDeclaration: (node) => {
      for (const { name, fn } of getExportedFunctions(node)) {
        if (fn.params.length !== 1 || fn.params[0].type !== "ObjectPattern") {
          report(fn, `\`${name}\` takes one object parameter: ${name}({ todos, users }).`)
        }
      }
    }
  })
})
