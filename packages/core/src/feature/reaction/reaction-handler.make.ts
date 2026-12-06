import { type Effect, Pipeable, type Schedule } from "effect"
import type { WrittenEventSchema } from "../../platform/will/will.schema.ts"
import type * as Event from "../../platform/event/event.make.ts"
import type * as Reaction from "./reaction.make.ts"

export interface CauseEvent<Tag extends string, Payload> {
  readonly id: string
  readonly commandId: string
  readonly tag: Tag
  readonly payload: Payload
}

export interface Durable {
  readonly retry: Schedule.Schedule<any, unknown, any, any>
}

export interface ReactionHandler<R> extends Pipeable.Pipeable {
  readonly reaction: Reaction.Any
  readonly durable: Durable | undefined
  readonly handle: (input: {
    readonly cause: CauseEvent<string, any>
  }) => Effect.Effect<ReadonlyArray<typeof WrittenEventSchema.Type>, unknown, R>
}

export interface Any extends ReactionHandler<any> {}

const makeHandler = <R>(
  reaction: Reaction.Any,
  handle: ReactionHandler<R>["handle"],
  durability: Durable | undefined
): ReactionHandler<R> => ({
  reaction,
  handle,
  durable: durability,
  pipe() {
    return Pipeable.pipeArguments(this, arguments)
  }
})

export const make = <Tag extends string, On extends Event.Any, Events extends Event.Any, E, R>(
  reaction: Reaction.Reaction<Tag, On, Events>,
  handle: (input: {
    readonly cause: CauseEvent<On["tag"], On["payload"]["Type"]>
  }) => Effect.Effect<ReadonlyArray<Event.WrittenOf<Events>>, E, R>
): ReactionHandler<R> => makeHandler(reaction, handle as any, undefined)
