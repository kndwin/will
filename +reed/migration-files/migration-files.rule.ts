import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { MigrationFileKind } from "./migration.rule-file-kind.ts"

export const MigrationFilesRule = Rule.make({
  id: "migration-files",
  description: RuleDescription.make({
    title: "Migration files",
    category: "Server",
    summary:
      "A `*.migration.ts` holds one schema change for the feature it sits in, as an Effect that needs only `SqlClient`. effect's `Migrator` runs them in order and records which have run, so each runs once per database.",
    points: [
      "Every export is an Effect named `…Migration` (`function-names`).",
      'The server\'s composition lists them for `Migrator.fromRecord`, keyed `<id>_<name>` (`"2_create_todos": CreateTodosMigration`). Ids only grow; a shipped migration is never edited, only followed by a new one.',
      "It is a data module, so `pure-files` applies: declaring the Effect runs nothing; the Migrator runs it."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/server/src/feature/tag/tag.migration.ts",
        code: `
          import { Effect } from "effect"

          export const CreateTagsMigration = Effect.void
        `
      })
    ]
  }),
  fileKinds: [MigrationFileKind]
})
