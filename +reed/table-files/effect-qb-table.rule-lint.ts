import * as RuleLint from "@kndwin/reed/RuleLint"

const isTableMake = (init: any): boolean =>
  init?.type === "CallExpression" &&
  init.callee?.type === "MemberExpression" &&
  ((init.callee.object?.name === "Table" && init.callee.property?.name === "make") ||
    (init.callee.property?.name === "pipe" && isTableMake(init.callee.object)))

export const EffectQbTableLint = RuleLint.make({
  id: "effect-qb-table",
  message: 'Export an effect-qb table: `export const XTable = Table.make("x", { … })`.',
  check: ({ report }) => ({
    ExportNamedDeclaration: (node) => {
      if (node.declaration?.type !== "VariableDeclaration") {
        return
      }
      for (const declarator of node.declaration.declarations.filter((d: any) => !isTableMake(d.init))) {
        report(declarator)
      }
    }
  })
})
