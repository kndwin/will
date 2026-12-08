import { Context, Effect, Layer, Schema, type Scope } from "effect"
import type { SqlClient } from "effect/sql"

export interface Written<Tag extends string, Payload> {
  readonly _tag: Tag
  readonly payload: Payload
}

export interface Projected<Tag extends string> {
  readonly "~@will/Projected": Tag
}

export interface ProjectedEvent<Payload> {
  readonly id: string
  readonly commandId: string
  readonly payload: Payload
}

export type Project<Payload> = (
  event: ProjectedEvent<Payload>,
  sql: SqlClient.SqlClient
) => Effect.Effect<unknown, unknown, SqlClient.SqlClient>

export interface Event<Tag extends string, Payload extends Schema.Top> {
  readonly tag: Tag
  readonly payload: Payload
  readonly key: (payload: Payload["Type"]) => string
  readonly make: (payload: Payload["Type"]) => Written<Tag, Payload["Type"]>
  readonly projection: Context.Key<Projected<Tag>, Project<Payload["Type"]>>
  readonly toLayer: <LE = never, LR = never>(
    build: Project<Payload["Type"]> | Effect.Effect<Project<Payload["Type"]>, LE, LR>
  ) => Layer.Layer<Projected<Tag>, LE, Exclude<LR, Scope.Scope>>
}

export interface Any {
  readonly tag: string
  readonly payload: Schema.Top
  readonly key: (payload: any) => string
  readonly make: (payload: any) => Written<string, any>
  readonly projection: Context.Key<any, any>
}

export type WrittenOf<E> = E extends Event<infer Tag, infer Payload> ? Written<Tag, Payload["Type"]> : never

export type PayloadOf<E, Tag extends string> = E extends Event<Tag, infer Payload> ? Payload["Type"] : never

export type ProjectedOf<E> = E extends { readonly tag: infer Tag extends string } ? Projected<Tag> : never

export const make = <const Tag extends string, Fields extends Schema.Struct.Fields>(
  tag: Tag,
  options: {
    readonly payload: Fields
    readonly key: (payload: Schema.Struct<Fields>["Type"]) => string
  }
): Event<Tag, Schema.Struct<Fields>> => {
  const projection = Context.Service<any, any>()(`@will/Event/${tag}/projection`)
  return {
    tag,
    payload: Schema.Struct(options.payload),
    key: options.key,
    make: (payload: unknown) => ({ _tag: tag, payload }),
    projection,
    toLayer: (build: unknown) => {
      if (Effect.isEffect(build)) {
        return Layer.effect(projection, build as Effect.Effect<any>)
      }
      return Layer.succeed(projection, build)
    }
  } as any
}
