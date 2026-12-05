import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ShapeFileKind } from "./shape.rule-file-kind.ts"

export const ShapeFilesRule = Rule.make({
  id: "shape-files",
  description: RuleDescription.make({
    title: "Shape files",
    category: "Shared",
    summary:
      "A `*.shape.ts`, in an app's `shared` package, declares shape contracts: what a client can subscribe to, with no word about storage. Both sides import it: collections on the client, shape sources on the server (`shape-source-files`).",
    points: [
      "Every export is a contract named `…Shape` (`function-names`), made with `Shape.make(name, { params, row, key })`.",
      "`row` is a Schema from the app's `*.schema.ts`; `key` is one of its fields.",
      "It is a data module, so `pure-files` applies."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/shared/src/feature/note/note.shape.ts",
        code: `
          import * as Shape from "@warp/schema/shape"
          import { Schema } from "effect"

          export const NoteShape = Shape.make("notes", {
            params: {},
            row: Schema.Struct({ id: Schema.String }),
            key: "id"
          })
        `
      })
    ]
  }),
  fileKinds: [ShapeFileKind]
})
