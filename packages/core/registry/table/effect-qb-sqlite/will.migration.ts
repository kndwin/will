import { Effect } from "effect"
import { Query } from "effect-qb"
import * as Sqlite from "effect-qb/sqlite"
import { WillCommandTable, WillEventTable, WillReactionTable } from "./will.table.ts"

export const WillMigration = Effect.gen(function* () {
  const qb = Sqlite.Executor.make()
  yield* qb.execute(Query.createTable(WillCommandTable))
  yield* qb.execute(Query.createTable(WillEventTable))
  yield* qb.execute(Query.createTable(WillReactionTable))
})
