import * as RuleLint from "@kndwin/reed/RuleLint"

const isMember = (node: any, object: string, property: string): boolean =>
  node.object?.name === object && node.property?.name === property

export const NoNondeterminismLint = RuleLint.make({
  id: "no-nondeterminism",
  message: "Data files give the same output for the same input: no `Math.random()`, `Date.now()` or `new Date()`.",
  check: ({ kind, report }) => {
    if (kind?.pure !== true) {
      return {}
    }
    return {
      MemberExpression: (node) => {
        if (isMember(node, "Math", "random") || isMember(node, "Date", "now")) {
          report(node, `\`${node.object.name}.${node.property.name}\` is non-deterministic.`)
        }
      },
      NewExpression: (node) => {
        if (node.callee?.name === "Date") {
          report(node, "`new Date()` is non-deterministic.")
        }
      }
    }
  }
})
