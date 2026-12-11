import * as RuleLint from "@kndwin/reed/RuleLint"

const isCommandConstructor = (callee: any): boolean =>
  callee?.type === "MemberExpression" &&
  callee.object?.name === "Command" &&
  (callee.property?.name === "make" || callee.property?.name === "Service")

export const CommandsInCommandFilesLint = RuleLint.make({
  id: "commands-in-command-files",
  message: "Define Commands in a *.command.ts, or a Will command in a *.command.make.ts: effects run only there.",
  check: ({ filename, report }) => {
    if (filename.endsWith(".command.ts") || filename.endsWith(".command.make.ts")) {
      return {}
    }
    return {
      CallExpression: (node) => {
        if (isCommandConstructor(node.callee)) {
          report(node)
        }
      }
    }
  }
})
