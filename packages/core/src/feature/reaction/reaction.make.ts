import { Context, Effect, Layer, type Schedule, type Scope } from "effect"
import type { SqlClient } from "effect/sql"
import type * as Event from "../../platform/event/event.make.ts"

export interface CauseEvent<Tag extends string, Payload> {
  readonly id: string
  readonly commandId: string
  readonly tag: Tag
  readonly payload: Payload
}

export type Handle<On extends Event.Any, Events extends Event.Any> = (input: {
  readonly cause: CauseEvent<On["tag"], On["payload"]["Type"]>
}) => Effect.Effect<ReadonlyArray<Event.WrittenOf<Events>>, unknown, SqlClient.SqlClient>

export interface Reaction<
  Self,
  Tag extends string,
  On extends Event.Any,
  Events extends Event.Any
> extends Context.ServiceClass<Self, `@will/Reaction/${Tag}`, Handle<On, Events>> {
  readonly tag: Tag
  readonly on: On
  readonly events: ReadonlyArray<Events>
  toLayer<LE = never, LR = never>(
    build: Handle<On, Events> | Effect.Effect<Handle<On, Events>, LE, LR>
  ): Layer.Layer<Self, LE, Exclude<LR, Scope.Scope>>
  durable(options: Durable): <LE, LR>(handler: Layer.Layer<Self, LE, LR>) => Layer.Layer<Self, LE, LR>
}

export interface Durable {
  readonly retry: Schedule.Schedule<any, unknown, any, any>
}

export interface Any extends Pick<Reaction<any, string, Event.Any, Event.Any>, "key" | "tag" | "on" | "events"> {}

export const makeDurableKey = (tag: string) => Context.Service<any, Durable>()(`@will/Reaction/${tag}/durable`)

export class DurableRetry extends Context.Service<
  DurableRetry,
  { readonly retry: Durable["retry"]; readonly tags: ReadonlyArray<string> | undefined }
>()("@will/Reaction/DurableRetry") {}

const makeHandlerLayer = (key: Context.Key<any, any>, build: unknown): Layer.Layer<any, any, any> => {
  if (Effect.isEffect(build)) {
    return Layer.effect(key, build as Effect.Effect<any>)
  }
  return Layer.succeed(key, build)
}

export const Service =
  <Self>() =>
  <const Tag extends string, On extends Event.Any, const Events extends ReadonlyArray<Event.Any>>(
    tag: Tag,
    options: {
      readonly on: On
      readonly events: Events
    }
  ): Reaction<Self, Tag, On, Events[number]> => {
    const Base = Context.Service<any, any>()(`@will/Reaction/${tag}`)
    return Object.assign(Base, {
      tag,
      on: options.on,
      events: options.events,
      toLayer: (build: unknown) => makeHandlerLayer(Base, build),
      durable: (durability: Durable) => (handler: Layer.Layer<any, any, any>) =>
        Layer.merge(handler, Layer.succeed(makeDurableKey(tag), durability))
    }) as any
  }

export const make = <const Tag extends string, On extends Event.Any, const Events extends ReadonlyArray<Event.Any>>(
  tag: Tag,
  options: {
    readonly on: On
    readonly events: Events
  }
): Reaction<`@will/Reaction/${Tag}`, Tag, On, Events[number]> => Service<`@will/Reaction/${Tag}`>()(tag, options)
