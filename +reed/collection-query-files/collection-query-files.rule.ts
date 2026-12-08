import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { CollectionQueryFileKind } from "./collection-query.rule-file-kind.ts"
import { ObjectInputLint } from "./object-input.rule-lint.ts"

export const CollectionQueryFilesRule = Rule.make({
  id: "collection-query-files",
  description: RuleDescription.make({
    title: "Collection query files",
    category: "Client · collections",
    summary:
      "A `*.collection-query.ts` defines a collection query: a join, filter, order and projection over open collections, evaluated on the client with the same `CollectionExpression` compiler that SQL shape sources use.",
    points: [
      "A collection query is a pipe of steps, each a function from query to query. Aliases flow through, so later steps destructure them; `CollectionQuery.stream` runs it as a `Stream<{ status, rows }>`.",
      "Steps: `from`, any number of `innerJoin` / `leftJoin` (a left join's alias may be `undefined` in `select`), `where` (several combine with `and`), `orderBy` and `select`. Without `select`, rows are the aliased records.",
      "A step is a value, so it can be named and reused (`const openOnly = CollectionQuery.where(…)`), and a query is a source: `CollectionQuery.from({ open: openIssues })` reads another query's rows.",
      "An equality join (`eq(a.x, b.y)`) uses a hash index; any other `on` tests every pair.",
      "Every export is a function named `…CollectionQuery` (`function-names`) that takes the collections it reads as one object (`TodoItemsCollectionQuery({ todos, users })`) and returns the query (`object-input`). Call sites then name each collection, and adding one never reorders the others.",
      "Its result rows are a Schema type from a `*.schema.ts`, so components can hold them in their model.",
      "It is a data module, so `pure-files` applies: building the query runs nothing; subscribing to its Stream does."
    ],
    examples: [
      RuleExample.make({
        file: "apps/x/collections/src/feature/todo/todo.collection-query.ts",
        code: `export const OpenCollectionQuery = ({ rows }: { readonly rows: ReadonlyArray<number> }) => rows`
      }),
      RuleExample.make({
        title: "positional collections",
        file: "apps/x/collections/src/feature/todo/todo.collection-query.ts",
        code: `export const JoinedCollectionQuery = (todos: ReadonlyArray<number>, users: ReadonlyArray<number>) => [...todos, ...users]`,
        flags: ObjectInputLint
      })
    ]
  }),
  fileKinds: [CollectionQueryFileKind],
  appliesTo: [CollectionQueryFileKind],
  linting: [ObjectInputLint]
})
