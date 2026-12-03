import { Schema } from "effect"
import type { Event, EventGroup } from "effect/eventlog"

export interface Command<
  Tag extends string,
  Payload extends Schema.Top,
  Events extends Event.Any,
  Error extends Schema.Top
> {
  readonly tag: Tag
  readonly payload: Payload
  readonly events: EventGroup.EventGroup<Events>
  readonly error: Error
}

export interface Any {
  readonly tag: string
  readonly payload: Schema.Top
  readonly events: EventGroup.EventGroup<any>
  readonly error: Schema.Top
}

export const make = <
  const Tag extends string,
  Fields extends Schema.Struct.Fields,
  Events extends Event.Any,
  Error extends Schema.Top = typeof Schema.Never
>(
  tag: Tag,
  options: {
    readonly payload: Fields
    readonly events: EventGroup.EventGroup<Events>
    readonly error?: Error
  }
): Command<Tag, Schema.Struct<Fields>, Events, Error> => ({
  tag,
  payload: Schema.Struct(options.payload),
  events: options.events,
  error: options.error ?? (Schema.Never as any)
})
