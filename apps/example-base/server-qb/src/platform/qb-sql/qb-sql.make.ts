import { Effect, Match } from "effect"
import { SqlClient } from "effect/sql"
import type { Query } from "effect-qb"
import * as Mysql from "effect-qb/mysql"
import * as Pg from "effect-qb/postgres"
import * as Sqlite from "effect-qb/sqlite"
import type { RenderedSchema } from "./qb-sql.schema.ts"

export const make = () =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const renderer: { readonly render: (plan: never) => unknown } = sql.onDialectOrElse({
      mysql: () => Mysql.Renderer.make(),
      sqlite: () => Sqlite.Renderer.make(),
      orElse: () => Pg.Renderer.make()
    })
    const bindable = (value: unknown) =>
      sql.onDialectOrElse({
        sqlite: () =>
          Match.value(value).pipe(
            Match.when(Match.boolean, (flag) => Number(flag)),
            Match.orElse(() => value)
          ),
        orElse: () => value
      })
    const execute = <P extends Query.QueryPlan<any, any, any, any, any, any, any, any, any, any>>(plan: P) => {
      const rendered = renderer.render(plan as never) as typeof RenderedSchema.Type
      return sql.unsafe<Query.ResultRow<P>>(rendered.sql, rendered.params.map(bindable))
    }
    return { sql, execute }
  })

export const makeRun = <P extends Query.QueryPlan<any, any, any, any, any, any, any, any, any, any>>(plan: P) =>
  Effect.flatMap(make(), (qb) => qb.execute(plan))
