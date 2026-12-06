import type * as ReactionHandler from "./reaction-handler.make.ts"

export const make =
  (options: ReactionHandler.Durable) =>
  <R>(self: ReactionHandler.ReactionHandler<R>): ReactionHandler.ReactionHandler<R> => ({ ...self, durable: options })
