import * as RuleLint from "@kndwin/reed/RuleLint"

const isFunction = (node: any) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression"

const isSchemaModule = (source: string) =>
  source.endsWith(".schema.ts") || /^@[\w-]+\/[\w-]+\/(?:[\w-]*-schema|\w*Schema|schema)$/.test(source)

const getSchemaImports = (program: any): ReadonlySet<string> =>
  new Set(
    (program.body ?? [])
      .filter((n: any) => n.type === "ImportDeclaration" && isSchemaModule(String(n.source?.value ?? "")))
      .flatMap((n: any) => n.specifiers.map((s: any) => String(s.local?.name ?? "")))
  )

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

const getTypeName = (param: any): string | undefined => {
  const annotation = param?.typeAnnotation?.typeAnnotation
  if (annotation?.type === "TSTypeReference") {
    return annotation.typeName?.name ?? annotation.typeName?.left?.name
  }
  if (annotation?.type === "TSTypeQuery") {
    return annotation.exprName?.left?.name
  }
  return undefined
}

export const SchemaInputLint = RuleLint.make({
  id: "schema-input",
  message: "An exported pure function's input type is a Schema type imported from a *.schema.ts.",
  check: ({ kind, report }) => {
    if (kind?.tested !== "colocated") {
      return {}
    }
    let fromSchema: ReadonlySet<string> = new Set()
    return {
      Program: (node) => {
        fromSchema = getSchemaImports(node)
      },
      ExportNamedDeclaration: (node) => {
        for (const { name, fn } of getExportedFunctions(node)) {
          const generic = fn.typeParameters !== undefined && fn.typeParameters !== null
          if (!generic && !fromSchema.has(getTypeName(fn.params[0]) ?? "")) {
            report(fn, `\`${name}\`'s input type is a Schema type imported from a *.schema.ts.`)
          }
        }
      }
    }
  }
})
