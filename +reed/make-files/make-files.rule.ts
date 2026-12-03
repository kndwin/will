import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { MakeFileKind } from "./make.rule-file-kind.ts"
import { ExportsMakeLint } from "./exports-make.rule-lint.ts"

export const MakeFilesRule = Rule.make({
  id: "make-files",
  description: RuleDescription.make({
    title: "Make files",
    category: "File kinds",
    summary:
      "A `*.make.ts` is a module's interface: it exports a `make` constructor, plus the types and companion constructors that go with it, so callers write `Thing.make(…)`.",
    points: [
      'Callers import it as a namespace: `import * as Thing from "./thing.make.ts"`, then `Thing.make(…)`.',
      "It must export `const make`. Helpers that build parts of it are named `make…`. It may also export `Service`, which builds a `Context.Service` class from the same inputs.",
      "It is a data module, so `pure-files` applies: no effects at import or call time. `make` may return an Effect, a Stream or a Layer that runs later.",
      "File names are kebab-case and say what they make: `point/point.make.ts`."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/point/point.make.ts",
        code: `
          export interface Point {
            readonly x: number
            readonly y: number
          }

          export const make = (x: number, y: number): Point => ({ x, y })
        `
      }),
      RuleExample.make({
        title: "no make",
        file: "packages/x/src/feature/point/point.make.ts",
        code: `export const point = (x: number, y: number) => ({ x, y })`,
        flags: ExportsMakeLint
      })
    ]
  }),
  fileKinds: [MakeFileKind],
  appliesTo: [MakeFileKind],
  linting: [ExportsMakeLint]
})
