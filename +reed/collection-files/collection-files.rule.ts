import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { CollectionFileKind } from "./collection.rule-file-kind.ts"
import { NoTypeExportsLint } from "./no-type-exports.rule-lint.ts"

export const CollectionFilesRule = Rule.make({
  id: "collection-files",
  description: RuleDescription.make({
    title: "Collection files",
    category: "Client · collections",
    summary:
      "A `*.collection.ts` declares a collection as a service: where its rows come from, how writes reach the server, and the layer that opens it. Code that reads or writes the collection asks for the service, the same way a component asks for a `Command.Service`.",
    table: {
      head: ["option", "`QueryCollection`", "`DurableStreamCollection`"],
      rows: [
        ["`shape`", "params, row Schema and key", "the same"],
        ["where rows come from", "Warp's snapshot endpoint, or your own `fetch(params)`", "the shape's durable stream"],
        ["`persist`", "`{ key(params) }`", "`{ key(params) }`"],
        [
          "`onInsert`, `onUpdate`, `onDelete`",
          "return the saved row",
          "return a `SettleStrategy`; default: `/mutations`"
        ],
        ["freshness", "`refetchInterval`", "live; `settleTimeout` bounds a write's wait"]
      ]
    },
    points: [
      "Both kinds take a shape contract (`Shape.make(name, { params, row, key })` from the app's `shared` package): its params, its row Schema and its key. The contract lives in a `*.shape.ts` (`shape-files`) and the server implements it in a `*.shape-source.ts` (`shape-source-files`). Changing a collection from live to request/response is changing `DurableStreamCollection.Service` to `QueryCollection.Service`.",
      "Exports are collection services, made with `DurableStreamCollection.Service` or `QueryCollection.Service`, named `…Collection` (`function-names`), and nothing else: no row types (`no-type-exports`). Code that needs a row writes `Shape.Row<typeof IssueShape>`. A plain definition (`makeDefinition`) is named `…Collection` too.",
      "There is no hand-written service around a collection: commands and subscriptions `yield*` the collection and call `insert`, `update` and `delete` on it, and a `*.collection-query.ts` joins open collections.",
      "Any feature may import another feature's `*.collection.ts` (`feature-folders`).",
      "It is a data module, so `pure-files` applies: declaring the class opens nothing; providing its layer does."
    ],
    sections: [
      {
        heading: "Settle strategies",
        paragraphs: [
          "A durable-stream write is synced when the change it produced comes back on the stream. Each handler returns a `SettleStrategy` (`@warp/client/settle-strategy`) saying how to tell, and the collection waits for it before dropping the write's pending value. `settleTimeout` (default 15 seconds) fails a wait that doesn't finish.",
          "`TransactionId({ txid })`: the change from that transaction. Exact; needs an endpoint that returns its txid.",
          "`Values()`: the same key, and for an update every patched field (`Equal.equals`). Someone else's write can't settle it early, but it never settles if the server rewrites a value (trims a title, stamps `updatedAt`).",
          "`Key()`: any change to the key after the write started, including a `Delete` when the write moved the row out of the shape. Use it when the server rewrites values.",
          "`Match({ match: (change, mutation) => … })`: your own predicate.",
          "`Delay({ duration })`: assume it synced after `duration`. The row can flicker back if the change arrives later.",
          "`None()`: settled once the handler returns. The row shows its synced value until the change arrives.",
          "Without a handler, the collection sends Warp's `/mutations` and waits on its `TransactionId`."
        ]
      }
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/collections/src/feature/tag/tag.collection.ts",
        code: `
          import * as QueryCollection from "@warp/client/query-collection"
          import { TagShape } from "@warp/rules-shared/domain"

          export class TagsCollection extends QueryCollection.Service<TagsCollection>()("rules/Tags", {
            shape: TagShape
          }) {}
        `
      }),
      RuleExample.make({
        title: "a row type",
        file: "apps/x/collections/src/feature/tag/tag.collection.ts",
        code: `
          import * as QueryCollection from "@warp/client/query-collection"
          import { TagShape } from "@warp/rules-shared/domain"

          export class TagsCollection extends QueryCollection.Service<TagsCollection>()("rules/Tags", {
            shape: TagShape
          }) {}
          export type Tag = string
        `,
        flags: NoTypeExportsLint
      })
    ]
  }),
  fileKinds: [CollectionFileKind],
  appliesTo: [CollectionFileKind],
  linting: [NoTypeExportsLint]
})
