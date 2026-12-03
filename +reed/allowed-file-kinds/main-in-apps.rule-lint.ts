import * as RuleLint from "@kndwin/reed/RuleLint"

export const MainInAppsLint = RuleLint.make({
  id: "main-in-apps",
  message: "main.ts is for app entries (apps/*).",
  tree: ({ files }) => files.filter((file) => /(^|\/)main\.tsx?$/.test(file) && !/(^|\/)apps\//.test(file))
})
