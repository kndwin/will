import { Schema } from "effect"

export interface Written<Tag extends string, Payload> {
  readonly _tag: Tag
  readonly payload: Payload
}

export interface Event<Tag extends string, Payload extends Schema.Top> {
  readonly tag: Tag
  readonly payload: Payload
  readonly key: (payload: Payload["Type"]) => string
  readonly make: (payload: Payload["Type"]) => Written<Tag, Payload["Type"]>
}

export interface Any {
  readonly tag: string
  readonly payload: Schema.Top
  readonly key: (payload: any) => string
  readonly make: (payload: any) => Written<string, any>
}

export type WrittenOf<E> = E extends Event<infer Tag, infer Payload> ? Written<Tag, Payload["Type"]> : never

export type PayloadOf<E, Tag extends string> = E extends Event<Tag, infer Payload> ? Payload["Type"] : never

export const make = <const Tag extends string, Fields extends Schema.Struct.Fields>(
  tag: Tag,
  options: {
    readonly payload: Fields
    readonly key: (payload: Schema.Struct<Fields>["Type"]) => string
  }
): Event<Tag, Schema.Struct<Fields>> => ({
  tag,
  payload: Schema.Struct(options.payload),
  key: options.key,
  make: (payload) => ({ _tag: tag, payload })
})
