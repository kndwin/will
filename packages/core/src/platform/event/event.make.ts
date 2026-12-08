import { Context, Effect, Layer, Schema, type Scope } from "effect"
import type { SqlClient } from "effect/sql"

export interface Written<Tag extends string, Payload> {
  readonly _tag: Tag
  readonly payload: Payload
}

export interface Appended<Payload> {
  readonly id: string
  readonly commandId: string
  readonly payload: Payload
}

export type Handle<Payload extends Schema.Top> = (
  event: Appended<Payload["Type"]>
) => Effect.Effect<unknown, unknown, SqlClient.SqlClient>

export interface Event<Self, Tag extends string, Payload extends Schema.Top> extends Context.ServiceClass<
  Self,
  `@will/Event/${Tag}`,
  Handle<Payload>
> {
  readonly tag: Tag
  readonly payload: Payload
  readonly aggregate: (payload: Payload["Type"]) => string
  make(payload: Payload["Type"]): Written<Tag, Payload["Type"]>
  toLayer<LE = never, LR = never>(
    build: Handle<Payload> | Effect.Effect<Handle<Payload>, LE, LR>
  ): Layer.Layer<Self, LE, Exclude<LR, Scope.Scope>>
}

export interface Any {
  readonly key: string
  readonly tag: string
  readonly payload: Schema.Top
  readonly aggregate: (payload: any) => string
}

export type WrittenOf<E> = E extends { readonly tag: infer Tag extends string; readonly payload: infer Payload }
  ? Payload extends Schema.Top
    ? Written<Tag, Payload["Type"]>
    : never
  : never

export type Identifier<E> = E extends Context.Key<infer Self, any> ? Self : never

export const Service =
  <Self>() =>
  <const Tag extends string, Fields extends Schema.Struct.Fields>(
    tag: Tag,
    options: {
      readonly payload: Fields
      readonly key: (payload: Schema.Struct<Fields>["Type"]) => string
    }
  ): Event<Self, Tag, Schema.Struct<Fields>> => {
    const Base = Context.Service<any, any>()(`@will/Event/${tag}`)
    return Object.assign(Base, {
      tag,
      payload: Schema.Struct(options.payload),
      aggregate: options.key,
      make: (payload: unknown) => ({ _tag: tag, payload }),
      toLayer: (build: unknown) => {
        if (Effect.isEffect(build)) {
          return Layer.effect(Base, build as Effect.Effect<any>)
        }
        return Layer.succeed(Base, build)
      }
    }) as any
  }

export const make = <const Tag extends string, Fields extends Schema.Struct.Fields>(
  tag: Tag,
  options: {
    readonly payload: Fields
    readonly key: (payload: Schema.Struct<Fields>["Type"]) => string
  }
): Event<`@will/Event/${Tag}`, Tag, Schema.Struct<Fields>> => Service<`@will/Event/${Tag}`>()(tag, options)
