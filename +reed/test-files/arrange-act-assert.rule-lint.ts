import * as RuleLint from "@kndwin/reed/RuleLint"

const order = ["Arrange", "Act", "Assert"]

const isTestCall = (callee: any): boolean =>
  (callee?.type === "Identifier" && (callee.name === "it" || callee.name === "test")) ||
  (callee?.type === "MemberExpression" &&
    callee.object?.name === "it" &&
    ["effect", "live"].includes(callee.property?.name))

export const ArrangeActAssertLint = RuleLint.make({
  id: "arrange-act-assert",
  message: "A test is three steps: // Arrange, // Act, // Assert, in that order.",
  check: ({ comments, report }) => ({
    CallExpression: (node) => {
      const body = node.arguments?.at(-1)
      if (!isTestCall(node.callee) || !/Function/.test(body?.type ?? "")) {
        return
      }
      const marks = comments()
        .filter((c) => c.start >= body.start && c.end <= body.end)
        .map((c) => c.value.trim())
      if (marks.join(",") !== order.join(",")) {
        report(node)
      }
    }
  })
})
