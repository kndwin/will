import * as RuleLint from "@kndwin/reed/RuleLint"

const isSchemaTypeQuery = (type: any): boolean =>
  type?.type === "TSTypeQuery" &&
  type.exprName?.type === "TSQualifiedName" &&
  ["Type", "Encoded"].includes(type.exprName.right?.name ?? "")

export const NoTypeAliasesLint = RuleLint.make({
  id: "no-type-aliases",
  message: "Use `typeof XSchema.Type` where it's needed.",
  check: ({ report }) => ({
    TSTypeAliasDeclaration: (node) => {
      if (isSchemaTypeQuery(node.typeAnnotation)) {
        const { left, right } = node.typeAnnotation.exprName
        report(
          node,
          `Don't alias a Schema's type: write \`typeof ${left?.name ?? "XSchema"}.${right.name}\` where it's used.`
        )
      }
    }
  })
})
