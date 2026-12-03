import * as RuleLint from "@kndwin/reed/RuleLint"

export const ColocatedTestLint = RuleLint.make({
  id: "colocated-test",
  message: "Add a colocated test next to this file (x.pure.ts → x.pure.test.ts, x.pure.map.ts → x.pure.map.test.ts).",
  tree: ({ files, kindOf }) =>
    files.filter((file) => kindOf(file)?.tested === "colocated" && !files.includes(file.replace(/\.ts$/, ".test.ts")))
})
