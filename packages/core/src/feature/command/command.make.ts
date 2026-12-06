import { Context, Effect, Layer, Schema, type Scope } from "effect"
import type { SqlClient } from "effect/sql"
import type * as Event from "../../platform/event/event.make.ts"

export type Handle<Payload extends Schema.Top, Events extends Event.Any, Error extends Schema.Top> = (input: {
  readonly payload: Payload["Type"]
}) => Effect.Effect<ReadonlyArray<Event.WrittenOf<Events>>, Error["Type"], SqlClient.SqlClient>

export interface Command<
  Self,
  Tag extends string,
  Payload extends Schema.Top,
  Events extends Event.Any,
  Error extends Schema.Top
> extends Context.ServiceClass<Self, `@will/Command/${Tag}`, Handle<Payload, Events, Error>> {
  readonly tag: Tag
  readonly payload: Payload
  readonly events: ReadonlyArray<Events>
  readonly error: Error
  toLayer<LE = never, LR = never>(
    build: Handle<Payload, Events, Error> | Effect.Effect<Handle<Payload, Events, Error>, LE, LR>
  ): Layer.Layer<Self, LE, Exclude<LR, Scope.Scope>>
}

export interface Any extends Pick<
  Command<any, string, Schema.Top, Event.Any, Schema.Top>,
  "key" | "tag" | "payload" | "events" | "error"
> {}

export type Identifier<C> = C extends Context.Key<infer Self, any> ? Self : never

export const Service =
  <Self>() =>
  <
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
  ): Command<Self, Tag, Schema.Struct<Fields>, Events[number], Error> => {
    const Base = Context.Service<any, any>()(`@will/Command/${tag}`)
    return Object.assign(Base, {
      tag,
      payload: Schema.Struct(options.payload),
      events: options.events,
      error: options.error ?? Schema.Never,
      toLayer: (build: unknown) => {
        if (Effect.isEffect(build)) {
          return Layer.effect(Base, build as Effect.Effect<any>)
        }
        return Layer.succeed(Base, build)
      }
    }) as any
  }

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
): Command<`@will/Command/${Tag}`, Tag, Schema.Struct<Fields>, Events[number], Error> =>
  Service<`@will/Command/${Tag}`>()(tag, options)
