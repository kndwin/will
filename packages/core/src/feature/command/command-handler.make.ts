import type { Effect, Schema } from "effect"
import type { Event } from "effect/eventlog"
import type { WrittenEventSchema } from "../../platform/will/will.schema.ts"
import type * as Command from "./command.make.ts"

export interface EventConstructor<Events extends Event.Any> {
  <const Tag extends Event.Tag<Events>>(
    tag: Tag,
    payload: Event.PayloadWithTag<Events, Tag>
  ): { readonly _tag: Tag; readonly payload: Event.PayloadWithTag<Events, Tag> }
}

export interface CommandHandler<C extends Command.Any, R> {
  readonly command: C
  readonly handle: (input: {
    readonly payload: any
    readonly event: EventConstructor<any>
  }) => Effect.Effect<ReadonlyArray<typeof WrittenEventSchema.Type>, unknown, R>
}

export interface Any {
  readonly command: Command.Any
  readonly handle: (input: {
    readonly payload: any
    readonly event: EventConstructor<any>
  }) => Effect.Effect<ReadonlyArray<typeof WrittenEventSchema.Type>, unknown, any>
}

export const make = <
  Tag extends string,
  Payload extends Schema.Top,
  Events extends Event.Any,
  Error extends Schema.Top,
  R
>(
  command: Command.Command<Tag, Payload, Events, Error>,
  handle: (input: {
    readonly payload: Payload["Type"]
    readonly event: EventConstructor<Events>
  }) => Effect.Effect<ReadonlyArray<Event.TaggedPayload<Events>>, Error["Type"], R>
): CommandHandler<Command.Command<Tag, Payload, Events, Error>, R> => ({ command, handle: handle as any })
