import * as RuleLint from "@kndwin/reed/RuleLint"

const governed = new Set([".make.ts", ".service.ts"])

const isFunctionLike = (init: any): boolean =>
  init?.type === "ArrowFunctionExpression" ||
  init?.type === "FunctionExpression" ||
  (init?.type === "CallExpression" && (isFunctionLike(init.callee) || init.callee?.object?.name === "Effect"))

export const MappersInMapFilesLint = RuleLint.make({
  id: "mappers-in-map-files",
  message: "Mappers live in a *.pure.map.ts as mapXToY.",
  check: ({ kind, report }) => {
    if (!governed.has(kind?.suffix ?? "")) {
      return {}
    }
    return {
      VariableDeclarator: (node) => {
        const name = node.id?.name ?? ""
        if (node.parent?.parent?.type === "Program" && /^(to|map)[A-Z]/.test(name) && isFunctionLike(node.init)) {
          report(
            node,
            `\`${name}\` converts one representation into another: move it to a *.pure.map.ts and name it mapXToY.`
          )
        }
      }
    }
  }
})
