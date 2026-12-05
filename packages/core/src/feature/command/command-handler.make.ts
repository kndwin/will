import type { Effect, Schema } from "effect"
import type { WrittenEventSchema } from "../../platform/will/will.schema.ts"
import type * as Event from "../../platform/event/event.make.ts"
import type * as Command from "./command.make.ts"

export interface CommandHandler<C extends Command.Any, R> {
  readonly command: C
  readonly handle: (input: {
    readonly payload: any
  }) => Effect.Effect<ReadonlyArray<typeof WrittenEventSchema.Type>, unknown, R>
}

export interface Any {
  readonly command: Command.Any
  readonly handle: (input: {
    readonly payload: any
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
  }) => Effect.Effect<ReadonlyArray<Event.WrittenOf<Events>>, Error["Type"], R>
): CommandHandler<Command.Command<Tag, Payload, Events, Error>, R> => ({ command, handle: handle as any })
