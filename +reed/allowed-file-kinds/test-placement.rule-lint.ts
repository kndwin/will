import * as RuleLint from "@kndwin/reed/RuleLint"

const pureTest = /\.pure(\.map|\.predicate)?\.test\.ts$/

const isInSrc = (file: string): boolean => /(^|\/)src\//.test(file)

const getTested = (file: string): string => file.replace(/\.test\.ts$/, ".ts")

export const TestPlacementLint = RuleLint.make({
  id: "test-placement",
  message: "src/ holds no tests except a colocated one, such as a *.pure.test.ts next to its *.pure.ts.",
  tree: ({ files, kindOf }) =>
    files.flatMap((file) => {
      if (!isInSrc(file) || kindOf(file)?.test !== true) {
        return []
      }
      const tested = getTested(file)
      const colocated = tested !== file && (pureTest.test(file) || kindOf(tested)?.tested === "colocated")
      if (!colocated) {
        return [
          {
            file,
            message:
              "Tests belong in the package's test/ folder; only a colocated test, such as a *.pure.test.ts, sits in src/."
          }
        ]
      }
      if (!files.includes(tested)) {
        return [{ file, message: "A colocated test sits next to the file it tests." }]
      }
      return []
    })
})
