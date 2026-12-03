import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { HttpApiFileKind } from "./http-api.rule-file-kind.ts"

export const HttpApiFilesRule = Rule.make({
  id: "http-api-files",
  description: RuleDescription.make({
    title: "HttpApi files",
    category: "Shared",
    summary:
      "A `*.http-api.ts`, in an app's `shared` package, declares the app's HttpApi: its groups and endpoints, and the API that adds them together (with `WarpGroup` from `@warp/schema/protocol`). The server implements it with `HttpApiBuilder`; the client calls it through `HttpApiClient`.",
    points: [
      "Every export is a group named `…Group` or an API named `…Api` (`function-names`).",
      "Payloads, successes and errors are Schemas from the app's `*.schema.ts`.",
      "It is a data module, so `pure-files` applies."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/shared/src/feature/note/note.http-api.ts",
        code: `
          import { HttpApi, HttpApiGroup } from "effect/http-api"

          export const NotesGroup = HttpApiGroup.make("notes")
          export const NotesApi = HttpApi.make("notes").add(NotesGroup)
        `
      })
    ]
  }),
  fileKinds: [HttpApiFileKind]
})
