import type { Event, EventGroup } from "effect/eventlog"

export interface Reaction<Tag extends string, On extends Event.Any, OnTag extends string, Events extends Event.Any> {
  readonly tag: Tag
  readonly on: EventGroup.EventGroup<On>
  readonly onTag: OnTag
  readonly events: EventGroup.EventGroup<Events>
  readonly durable: boolean
}

export interface Any {
  readonly tag: string
  readonly on: EventGroup.EventGroup<any>
  readonly onTag: string
  readonly events: EventGroup.EventGroup<any>
  readonly durable: boolean
}

export const make = <
  const Tag extends string,
  On extends Event.Any,
  const OnTag extends Event.Tag<On>,
  Events extends Event.Any
>(
  tag: Tag,
  options: {
    readonly on: readonly [EventGroup.EventGroup<On>, OnTag]
    readonly events: EventGroup.EventGroup<Events>
    readonly durable?: boolean
  }
): Reaction<Tag, On, OnTag, Events> => ({
  tag,
  on: options.on[0],
  onTag: options.on[1],
  events: options.events,
  durable: options.durable ?? false
})
