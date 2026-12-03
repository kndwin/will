import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ShapeSourceFileKind } from "./shape-source.rule-file-kind.ts"

export const ShapeSourceFilesRule = Rule.make({
  id: "shape-source-files",
  description: RuleDescription.make({
    title: "Shape source files",
    category: "Server",
    summary:
      "A `*.shape-source.ts`, on a server, implements a shape contract: it says which table a shape reads, how its filter is written, and so which rows a client with given params sees. The contract itself (`Shape.make` with `params`, `row` and `key`) is shared and lives in a `*.shape.ts` (`shape-files`).",
    table: {
      head: ["adapter", "package", "filter"],
      rows: [
        [
          "`SqlShape.make(shape, { … })`",
          "`@warp/server/sql-shape`",
          "`where: (row, params) => CollectionExpression`, typed by the contract's row, or `whereSql: (sql, params) => sql`…``, a raw `Statement` fragment"
        ],
        [
          "`QbShape.make(shape, { … })`",
          "`@warp/server-qb/qb-shape`",
          "`where: (params) => Query.eq(Table.column, …)`, over an effect-qb table"
        ],
        [
          "`ReyloShape.make(shape, { … })`",
          "`@warp/server-reylo/reylo-shape`",
          "`query: issuesByProject`, a `.sql` file typed by reylo (any Standard Query)"
        ]
      ]
    },
    points: [
      "Every export is a shape source named `…ShapeSource` (`function-names`), made by an adapter.",
      "`QbShape` also checks at compile time that the contract's row fits the table, and `ReyloShape` that the query's params and rows fit the contract.",
      "The server lists its sources once, `ShapeSources.layer([IssueShapeSource, MemberShapeSource])`, and Warp's outbox migration installs its trigger on each source's table.",
      "Warp only talks to a source through `ShapeSource` (`snapshot`, `matches`, `writes`), so sources from different adapters mix in one app. Fan-out asks each source which changed rows match, so filters keep their database's own semantics.",
      "It is a data module, so `pure-files` applies: declaring a source runs nothing; the `ShapeSources` layer builds it."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/server/src/feature/note/note.shape-source.ts",
        code: `
          import * as SqlShape from "@warp/server/sql-shape"

          export const NoteShapeSource = SqlShape.make(null as never, { table: "notes", whereSql: (sql) => sql\`true\` })
        `
      })
    ]
  }),
  fileKinds: [ShapeSourceFileKind]
})
