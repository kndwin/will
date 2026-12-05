import { Schema } from "effect"
import type * as Event from "../../platform/event/event.make.ts"

export interface Command<
  Tag extends string,
  Payload extends Schema.Top,
  Events extends Event.Any,
  Error extends Schema.Top
> {
  readonly tag: Tag
  readonly payload: Payload
  readonly events: ReadonlyArray<Events>
  readonly error: Error
}

export interface Any extends Command<string, Schema.Top, Event.Any, Schema.Top> {}

export const make = <
  const Tag extends string,
  Fields extends Schema.Struct.Fields,
  const Events extends ReadonlyArray<Event.Any>,
  Error extends Schema.Top = typeof Schema.Never
>(
  tag: Tag,
  options: {
    readonly payload: Fields
    readonly events: Events
    readonly error?: Error
  }
): Command<Tag, Schema.Struct<Fields>, Events[number], Error> => ({
  tag,
  payload: Schema.Struct(options.payload),
  events: options.events,
  error: options.error ?? (Schema.Never as any)
})
