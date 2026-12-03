import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { DFileKind } from "./d.rule-file-kind.ts"
import { NoBarrelsLint } from "./no-barrels.rule-lint.ts"
import { NoReexportsLint } from "./no-reexports.rule-lint.ts"
import { TestPlacementLint } from "./test-placement.rule-lint.ts"
import { MainInAppsLint } from "./main-in-apps.rule-lint.ts"

export const AllowedFileKindsRule = Rule.make({
  id: "allowed-file-kinds",
  description: RuleDescription.make({
    title: "File kinds",
    category: "Workspace",
    summary:
      "Every source file Reed checks (laid out as `feature/` and `platform/`, see `feature-folders`) is one of the declared kinds. Each kind is declared by the rule that introduces it, in a `+reed/` folder that covers the file, and `config/file-kind` fails a file of no declared kind.",
    table: {
      head: ["file", "what it holds", "rule"],
      rows: [
        ["`*.make.ts`", "a module's interface: exports `make`", "`make-files`"],
        ["`*.schema.ts`", "Schemas, Schema classes and their types", "`schema-files`"],
        ["`*.constant.ts`", "plain values and their types", "`constant-files`"],
        ["`*.pure.ts`", "pure getters and composers", "`pure-files`"],
        ["`*.pure.map.ts`", "pure mappers, `mapXToY`", "`pure-files`"],
        ["`*.pure.predicate.ts`", "pure predicates, `is…`, `has…`, `should…`", "`pure-files`"],
        ["`*.test.ts`", "a test: next to its pure file, or in `test/`", "`test-files`"],
        ["`*.build.ts`", "side effects: the file system, processes, the network", "`build-files`"],
        ["`*.config.ts`, `alchemy.run.ts`, `+reed/` files", "tool config and rules", "`config-files`"],
        ["`*.d.ts`", "type declarations", "`allowed-file-kinds`"],
        ["`main.ts`", "an app's entry (`apps/*` only)", "`reed.config.ts`, `allowed-file-kinds`"],
        ["anything else", "a kind a local rule declares", "that rule"]
      ]
    },
    points: [
      'No barrels. No `index.ts` (`no-barrels`), and no `export … from "…"` (`no-reexports`). Packages list each module in `package.json` `exports`.',
      "kebab-case. Every folder and file name is lowercase words joined by `-` (`config/naming`): `feature/code-block/code-block.pure.ts`.",
      "The only tests in `src/` are colocated ones, each next to the file it tests, such as `*.pure.test.ts` next to its `*.pure.ts` (`test-placement`); every other test lives in the package's `test/` folder.",
      "`main.ts` is an app's entry, so it only appears under `apps/` (`main-in-apps`).",
      "Generated or vendored files (`*.generated.ts`, a folder another tool writes) go in `workspace.ignore` in `reed.config.ts`: regenerate them, never edit them."
    ],
    sections: [
      {
        heading: "Rule folders",
        paragraphs: [
          "A rule lives in a flat `+reed/<rule>/` folder next to the code it covers: `<rule>.rule.ts` holds its description and examples (the examples are the rule tests), and each file kind and lint it uses has its own `<kind>.rule-file-kind.ts` or `<lint>.rule-lint.ts`.",
          "A rule covers files in the folder that holds `+reed/`, and below."
        ]
      }
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/size/size.constant.ts",
        code: `export const sizes = ["sm", "md"] as const`
      }),
      RuleExample.make({
        title: "a barrel",
        files: ["packages/x/src/index.ts"],
        flags: NoBarrelsLint
      }),
      RuleExample.make({
        title: "a re-export",
        file: "packages/x/src/feature/point/re.pure.ts",
        code: `export { make } from "./point.make.ts"`,
        flags: NoReexportsLint
      }),
      RuleExample.make({
        title: "tests in place",
        files: [
          "packages/x/src/feature/cart/cart.pure.ts",
          "packages/x/src/feature/cart/cart.pure.test.ts",
          "packages/x/test/cart.test.ts"
        ]
      }),
      RuleExample.make({
        title: "a test in src/",
        files: ["packages/x/src/feature/cart/cart.test.ts"],
        flags: TestPlacementLint
      }),
      RuleExample.make({
        title: "a pure test with nothing to test",
        files: ["packages/x/src/feature/cart/cart.pure.test.ts"],
        flags: TestPlacementLint
      }),
      RuleExample.make({
        title: "main.ts in a package",
        files: ["packages/x/src/main.ts"],
        flags: MainInAppsLint
      }),
      RuleExample.make({
        title: "main.ts in an app",
        files: ["apps/x/src/main.ts"]
      })
    ]
  }),
  fileKinds: [DFileKind],
  linting: [NoBarrelsLint, NoReexportsLint, TestPlacementLint, MainInAppsLint]
})
