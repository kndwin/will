import type { Schedule } from "effect"
import type * as Event from "../../platform/event/event.make.ts"

export interface Durable {
  readonly retry: Schedule.Schedule<any, unknown, any, any>
}

export interface Reaction<Tag extends string, On extends Event.Any, Events extends Event.Any> {
  readonly tag: Tag
  readonly on: On
  readonly events: ReadonlyArray<Events>
  readonly durable: Durable | undefined
}

export interface Any extends Reaction<string, Event.Any, Event.Any> {}

export const make = <const Tag extends string, On extends Event.Any, const Events extends ReadonlyArray<Event.Any>>(
  tag: Tag,
  options: {
    readonly on: On
    readonly events: Events
    readonly durable?: Durable | undefined
  }
): Reaction<Tag, On, Events[number]> => ({
  tag,
  on: options.on,
  events: options.events,
  durable: options.durable
})
