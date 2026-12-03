import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { BuildFileKind } from "./build.rule-file-kind.ts"

export const BuildFilesRule = Rule.make({
  id: "build-files",
  description: RuleDescription.make({
    title: "Build files",
    category: "File kinds",
    summary:
      "A `*.build.ts` is where side effects live: the file system, child processes, the network, a CLI, a dev-server plugin.",
    points: [
      "It may use `node:*`, the file system, child processes and the network.",
      "Its exported functions say what kind of effect they have: `make…`, `load…`, `run…`, `compile…`, `watch…` or `scan…` (`function-names`).",
      "Logic that can be pure moves into a `*.pure.ts` with its test, where it runs without a disk. The `.build.ts` files only load inputs, run programs and report."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/config/config.build.ts",
        code: `
          import { readFileSync } from "node:fs"

          export const loadConfig = (path: string) => JSON.parse(readFileSync(path, "utf8"))
        `
      })
    ]
  }),
  fileKinds: [BuildFileKind]
})
