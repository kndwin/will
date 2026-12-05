import type * as CommandHandler from "../../feature/command/command-handler.make.ts"
import type * as Projection from "../../feature/projection/projection.make.ts"
import type * as ReactionHandler from "../../feature/reaction/reaction-handler.make.ts"

export interface Module<R> {
  readonly name: string
  readonly commands: ReadonlyArray<CommandHandler.Any>
  readonly projections: ReadonlyArray<Projection.Any>
  readonly reactions: ReadonlyArray<ReactionHandler.Any>
  readonly services?: R
}

export type Services<M> = M extends Module<infer R> ? R : never

export const make = <
  const Commands extends ReadonlyArray<CommandHandler.Any>,
  const Reactions extends ReadonlyArray<ReactionHandler.Any>
>(
  name: string,
  parts: {
    readonly commands: Commands
    readonly projections: ReadonlyArray<Projection.Any>
    readonly reactions: Reactions
  }
): Module<
  | (Commands[number] extends CommandHandler.CommandHandler<any, infer R> ? R : never)
  | (Reactions[number] extends ReactionHandler.ReactionHandler<infer R> ? R : never)
> => ({ name, commands: parts.commands, projections: parts.projections, reactions: parts.reactions })

export const makeGraph = (module: Module<any>) => ({
  name: module.name,
  commands: module.commands.map((handler) => ({
    tag: handler.command.tag,
    events: handler.command.events.map((event) => event.tag)
  })),
  reactions: module.reactions.map((handler) => ({
    tag: handler.reaction.tag,
    on: handler.reaction.on.tag,
    events: handler.reaction.events.map((event) => event.tag),
    durable: handler.reaction.durable !== undefined
  })),
  projected: module.projections.flatMap((projection) => projection.events.map((event) => event.tag))
})
