import { Context, Layer, type Schedule } from "effect"

export interface Options {
  readonly retry: Schedule.Schedule<any, unknown, any, any>
}

export const makeKey = (tag: string) => Context.Service<any, Options>()(`@will/Durable/${tag}`)

export const make = (reaction: { readonly tag: string }, options: Options): Layer.Layer<never> =>
  Layer.succeed(makeKey(reaction.tag), options) as Layer.Layer<never>
