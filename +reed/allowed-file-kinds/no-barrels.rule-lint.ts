import * as RuleLint from "@kndwin/reed/RuleLint"

export const NoBarrelsLint = RuleLint.make({
  id: "no-barrels",
  message: "No barrel files: export from the file itself and list it in package.json `exports`.",
  tree: ({ files }) => files.filter((file) => /(^|\/)index\.tsx?$/.test(file))
})
