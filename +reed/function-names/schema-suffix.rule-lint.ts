import * as RuleLint from "@kndwin/reed/RuleLint"

const getExportedNames = (node: any): ReadonlyArray<string> => {
  const d = node.declaration
  if (d?.type === "VariableDeclaration") {
    return d.declarations.map((v: any) => v.id?.name ?? "")
  }
  if (d?.type === "FunctionDeclaration") {
    return [d.id?.name ?? ""]
  }
  return []
}

export const SchemaSuffixLint = RuleLint.make({
  id: "schema-suffix",
  message: "Exported Schemas end in Schema.",
  check: ({ kind, report }) => {
    if (kind?.suffix !== ".schema.ts") {
      return {}
    }
    return {
      ExportNamedDeclaration: (node) => {
        for (const name of getExportedNames(node).filter((n) => !n.endsWith("Schema"))) {
          report(
            node,
            `\`${name}\` is a Schema: name it ${name}Schema, and use \`typeof ${name}Schema.Type\` for its type.`
          )
        }
      }
    }
  }
})
