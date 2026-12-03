import * as RuleLint from "@kndwin/reed/RuleLint"

const isFunctionLike = (init: any): boolean =>
  init?.type === "ArrowFunctionExpression" ||
  init?.type === "FunctionExpression" ||
  (init?.type === "CallExpression" && (isFunctionLike(init.callee) || init.callee?.object?.name === "Effect"))

const getExported = (node: any): ReadonlyArray<{ readonly name: string; readonly isFunction: boolean }> => {
  const d = node.declaration
  if (d?.type === "VariableDeclaration") {
    return d.declarations.map((v: any) => ({ name: v.id?.name ?? "", isFunction: isFunctionLike(v.init) }))
  }
  if (d?.type === "FunctionDeclaration") {
    return [{ name: d.id?.name ?? "", isFunction: true }]
  }
  if (d?.type === "ClassDeclaration") {
    return [{ name: d.id?.name ?? "", isFunction: false }]
  }
  return []
}

export const PrefixLint = RuleLint.make({
  id: "prefix",
  message: "Exports are named for their file kind.",
  check: ({ kind, report }) => {
    const exports = kind?.exports
    if (exports === undefined) {
      return {}
    }
    return {
      ExportNamedDeclaration: (node) => {
        for (const { name, isFunction } of getExported(node)) {
          const pattern = (isFunction && (exports.functions ?? exports.all)) || exports.all
          if (pattern !== undefined && !pattern.test(name)) {
            report(node, `\`${name}\` in a *${kind?.suffix ?? ""} is named ${exports.expected}.`)
          }
        }
      }
    }
  }
})
