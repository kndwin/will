import * as RuleLint from "@kndwin/reed/RuleLint"

const schemaRoots = new Set(["Schema", "UiSchema", "Model"])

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
  if (node?.type === "TSAsExpression" || node?.type === "TSSatisfiesExpression") {
    return getRoot(node.expression)
  }
  return undefined
}

const isSchemaClass = (d: any): boolean => d.type === "ClassDeclaration" && schemaRoots.has(getRoot(d.superClass) ?? "")

const isSchemaValue = (d: any): boolean =>
  d.type === "VariableDeclaration" &&
  d.declarations.every((v: any) => v.init?.type === "CallExpression" && schemaRoots.has(getRoot(v.init) ?? ""))

export const OnlySchemasLint = RuleLint.make({
  id: "only-schemas",
  message: "Export only Schemas, built with Schema.*, UiSchema.* or Model.*, or classes extending them.",
  check: ({ report }) => ({
    ExportNamedDeclaration: (node) => {
      const d = node.declaration
      if (d === null || d === undefined || d.type.startsWith("TS")) {
        return
      }
      if (!isSchemaClass(d) && !isSchemaValue(d)) {
        report(node)
      }
    }
  })
})
