import { Effect } from "effect"
import { SqlClient } from "effect/sql"
import type { SqlError } from "effect/sql"

export interface StandardQuery<Input, Output> {
  readonly "~standard": {
    readonly types?: { readonly input: Input; readonly output: Output } | undefined
    readonly query: {
      readonly text: string
      readonly encode: (input: unknown) => ReadonlyArray<unknown>
      readonly output: (rows: ReadonlyArray<{ readonly [column: string]: unknown }>) => Output
    }
  }
}

export type InputOf<Q> = Q extends StandardQuery<infer Input, any> ? Input : never
export type OutputOf<Q> = Q extends StandardQuery<any, infer Output> ? Output : never

export const make = () =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const rows = <Q extends StandardQuery<any, any>>(query: Q, input: InputOf<Q>) =>
      sql.unsafe<{ readonly [column: string]: unknown }>(query["~standard"].query.text, [
        ...query["~standard"].query.encode(input)
      ])
    const run = <Q extends StandardQuery<any, any>>(
      query: Q,
      input: InputOf<Q>
    ): Effect.Effect<OutputOf<Q>, SqlError.SqlError> => {
      const standard = query["~standard"].query
      const decoded = standard as {
        readonly dialect?: unknown
        readonly cardinality?: unknown
        readonly decode?: (rows: ReadonlyArray<ReadonlyArray<unknown>>) => OutputOf<Q>
      }
      const decode = decoded.decode
      if (decode === undefined || decoded.dialect === "postgres" || decoded.cardinality === "none") {
        return rows(query, input).pipe(Effect.map((result): OutputOf<Q> => standard.output(result)))
      }
      return sql
        .unsafe(standard.text, [...standard.encode(input)])
        .values.pipe(Effect.map((result): OutputOf<Q> => decode(result)))
    }
    return { sql, rows, run }
  })

export const makeRun = <Q extends StandardQuery<any, any>>(query: Q, input: InputOf<Q>) =>
  Effect.flatMap(make(), (reylo) => reylo.run(query, input))
