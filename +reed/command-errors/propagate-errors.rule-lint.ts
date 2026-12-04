import * as RuleLint from "@kndwin/reed/RuleLint"

const swallowing = ["match", "matchEffect", "catch", "catchCause"]

export const PropagateErrorsLint = RuleLint.make({
  id: "propagate-errors",
  message:
    "A Command propagates its typed error: declare it as `error`, drop the ones it can't have with Effect.catchTags, and match it where the Command is issued (Command.match).",
  check: ({ report }) => ({
    CallExpression: (node) => {
      const callee = node.callee
      if (
        callee.type === "MemberExpression" &&
        callee.object.type === "Identifier" &&
        callee.object.name === "Effect" &&
        callee.property.type === "Identifier" &&
        swallowing.includes(callee.property.name)
      ) {
        report(node)
      }
    }
  })
})
