import type { Effect } from "effect"
import type { Event, EventGroup } from "effect/eventlog"
import type { SqlClient, SqlError } from "effect/sql"

export interface ProjectedEvent<Payload> {
  readonly id: string
  readonly commandId: string
  readonly payload: Payload
}

export interface Projection<Events extends Event.Any> {
  readonly events: EventGroup.EventGroup<Events>
  readonly handlers: (
    sql: SqlClient.SqlClient
  ) => Record<string, ((event: ProjectedEvent<any>) => Effect.Effect<unknown, SqlError.SqlError>) | undefined>
}

export interface Any {
  readonly events: EventGroup.EventGroup<any>
  readonly handlers: (
    sql: SqlClient.SqlClient
  ) => Record<string, ((event: ProjectedEvent<any>) => Effect.Effect<unknown, SqlError.SqlError>) | undefined>
}

export const make = <Events extends Event.Any>(
  events: EventGroup.EventGroup<Events>,
  handlers: (sql: SqlClient.SqlClient) => {
    readonly [Tag in Event.Tag<Events>]?: (
      event: ProjectedEvent<Event.PayloadWithTag<Events, Tag>>
    ) => Effect.Effect<unknown, SqlError.SqlError>
  }
): Projection<Events> => ({ events, handlers: handlers as any })
