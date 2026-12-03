import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"

export const FeatureFoldersRule = Rule.make({
  id: "feature-folders",
  description: RuleDescription.make({
    title: "Feature and platform folders",
    category: "Workspace",
    summary:
      "Every package, app and tool has the same `src/` layout, after [Bulletproof React](https://github.com/alan2207/bulletproof-react): `main.ts` (apps only: run the program with its Layers), `feature/<name>/` (one capability) and `platform/<name>/` (what features stand on, and what puts them together).",
    points: [
      "`feature/` holds one self-contained capability: a page, a panel, a component, a service.",
      "`platform/` holds what several features share, the runtime, and composition, which is allowed to import features.",
      "A feature never imports another feature. If two features need the same thing, it moves to `platform/`. If something needs to put features together, it lives in `platform/`.",
      "Imports go one way: `platform/<shared>` ← `feature/*` ← `platform/<composition>`. Packages import each other only through `package.json` `exports`."
    ],
    sections: [
      {
        heading: "Where it's checked",
        paragraphs: [
          "The layout is `layout.src` in `reed.config.ts`, checked by `config/layout`: a file outside `feature/<name>/` and `platform/<name>/` (or `src/main.ts` for an app) fails. A workspace can allow more entries there, such as a single `*.theme.ts` at the root of `src/`.",
          'Feature isolation is `layout.features` in `reed.config.ts`, checked by `config/feature-isolation`. `except` lists the file kinds that are data and may be imported across features, such as `[".collection.ts"]`.'
        ]
      }
    ],
    examples: [
      RuleExample.make({
        title: "a feature using the platform",
        file: "packages/x/src/feature/greet/greet.pure.ts",
        code: `
          import type { GetGreetingInputSchema } from "../../platform/text/text.schema.ts"

          export const getGreeting = ({ name }: typeof GetGreetingInputSchema.Type) => \`Hello, \${name}\`
        `
      })
    ]
  })
})
