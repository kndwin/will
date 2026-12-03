import * as RuleLint from "@kndwin/reed/RuleLint"

const isTypeDeclaration = (node: any): boolean =>
  node.exportKind === "type" ||
  ["TSTypeAliasDeclaration", "TSInterfaceDeclaration"].includes(node.declaration?.type ?? "")

export const NoTypeExportsLint = RuleLint.make({
  id: "no-type-exports",
  message:
    "Don't export a row type from a collection: write `Shape.Row<typeof XShape>` or `typeof XSchema.Type` where it's used.",
  check: ({ report }) => ({
    ExportNamedDeclaration: (node) => {
      if (isTypeDeclaration(node)) {
        report(node)
      }
    }
  })
})
