import type { Effect } from "effect"
import type { SqlClient, SqlError } from "effect/sql"
import type * as Event from "../../platform/event/event.make.ts"

export interface ProjectedEvent<Payload> {
  readonly id: string
  readonly commandId: string
  readonly payload: Payload
}

export interface Projection<Events extends Event.Any> {
  readonly events: ReadonlyArray<Events>
  readonly handlers: (
    sql: SqlClient.SqlClient
  ) => Record<
    string,
    ((event: ProjectedEvent<any>) => Effect.Effect<unknown, SqlError.SqlError, SqlClient.SqlClient>) | undefined
  >
}

export interface Any {
  readonly events: ReadonlyArray<Event.Any>
  readonly handlers: (
    sql: SqlClient.SqlClient
  ) => Record<
    string,
    ((event: ProjectedEvent<any>) => Effect.Effect<unknown, SqlError.SqlError, SqlClient.SqlClient>) | undefined
  >
}

export const make = <const Events extends ReadonlyArray<Event.Any>>(
  events: Events,
  handlers: (sql: SqlClient.SqlClient) => {
    readonly [Tag in Events[number]["tag"]]: (
      event: ProjectedEvent<Event.PayloadOf<Events[number], Tag>>
    ) => Effect.Effect<unknown, SqlError.SqlError, SqlClient.SqlClient>
  }
): Projection<Events[number]> => ({ events, handlers: handlers as any })
