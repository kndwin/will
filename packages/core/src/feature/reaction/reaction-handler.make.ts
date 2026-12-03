import type { Effect } from "effect"
import type { Event } from "effect/eventlog"
import type { WrittenEventSchema } from "../../platform/will/will.schema.ts"
import type * as Reaction from "./reaction.make.ts"

export interface CauseEvent<Tag extends string, Payload> {
  readonly id: string
  readonly commandId: string
  readonly tag: Tag
  readonly payload: Payload
}

export interface EventConstructor<Events extends Event.Any> {
  <const Tag extends Event.Tag<Events>>(
    tag: Tag,
    payload: Event.PayloadWithTag<Events, Tag>
  ): { readonly _tag: Tag; readonly payload: Event.PayloadWithTag<Events, Tag> }
}

export interface ReactionHandler<R> {
  readonly reaction: Reaction.Any
  readonly handle: (input: {
    readonly cause: CauseEvent<string, any>
    readonly event: EventConstructor<any>
  }) => Effect.Effect<ReadonlyArray<typeof WrittenEventSchema.Type>, unknown, R>
}

export interface Any {
  readonly reaction: Reaction.Any
  readonly handle: (input: {
    readonly cause: CauseEvent<string, any>
    readonly event: EventConstructor<any>
  }) => Effect.Effect<ReadonlyArray<typeof WrittenEventSchema.Type>, unknown, any>
}

export const make = <Tag extends string, On extends Event.Any, OnTag extends string, Events extends Event.Any, E, R>(
  reaction: Reaction.Reaction<Tag, On, OnTag, Events>,
  handle: (input: {
    readonly cause: CauseEvent<OnTag, Event.PayloadWithTag<On, OnTag>>
    readonly event: EventConstructor<Events>
  }) => Effect.Effect<ReadonlyArray<Event.TaggedPayload<Events>>, E, R>
): ReactionHandler<R> => ({ reaction, handle: handle as any })
