import { Effect, Layer, type Scope } from "effect"
import type * as Event from "../../platform/event/event.make.ts"

export type Handlers<Events extends Event.Any> = {
  readonly [Tag in Events["tag"]]: Event.Project<Event.PayloadOf<Events, Tag>>
}

const makeEventLayers = (events: ReadonlyArray<Event.Any>, handlers: Handlers<Event.Any>) =>
  Layer.mergeAll(
    Layer.empty,
    ...events.map((event) => Layer.succeed(event.projection, handlers[event.tag]) as Layer.Layer<never>)
  )

export const make = <const Events extends ReadonlyArray<Event.Any>, LE = never, LR = never>(
  events: Events,
  build: Handlers<Events[number]> | Effect.Effect<Handlers<Events[number]>, LE, LR>
): Layer.Layer<Event.ProjectedOf<Events[number]>, LE, Exclude<LR, Scope.Scope>> => {
  if (Effect.isEffect(build)) {
    return Layer.unwrap(Effect.map(build, (handlers) => makeEventLayers(events, handlers))) as any
  }
  return makeEventLayers(events, build) as any
}
