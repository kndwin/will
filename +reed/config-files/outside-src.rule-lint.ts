import * as RuleLint from "@kndwin/reed/RuleLint"

const configKinds = /(\.config\.ts|\/alchemy\.run\.ts|\.rule\.ts|\.rule-lint\.ts|\.rule-file-kind\.ts)$/

export const OutsideSrcLint = RuleLint.make({
  id: "outside-src",
  message: "Config and rule files live outside src/: at a package's root, or in a +reed/ folder.",
  tree: ({ files }) => files.filter((file) => /(^|\/)src\//.test(file) && configKinds.test(`/${file}`))
})
