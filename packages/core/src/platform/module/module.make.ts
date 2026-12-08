import type * as Command from "../../feature/command/command.make.ts"
import type * as Projection from "../../feature/projection/projection.make.ts"
import type * as Reaction from "../../feature/reaction/reaction.make.ts"

export interface Module<R> {
  readonly name: string
  readonly commands: ReadonlyArray<Command.Any>
  readonly projections: ReadonlyArray<Projection.Any>
  readonly reactions: ReadonlyArray<Reaction.Any>
  readonly services?: R
}

export type Services<M> = M extends Module<infer R> ? R : never

export const make = <
  const Commands extends ReadonlyArray<Command.Any>,
  const Reactions extends ReadonlyArray<Reaction.Any>
>(
  name: string,
  parts: {
    readonly commands: Commands
    readonly projections: ReadonlyArray<Projection.Any>
    readonly reactions: Reactions
  }
): Module<Command.Identifier<Commands[number]> | Command.Identifier<Reactions[number]>> => ({
  name,
  commands: parts.commands,
  projections: parts.projections,
  reactions: parts.reactions
})

export const makeGraph = (module: Module<any>) => ({
  name: module.name,
  commands: module.commands.map((command) => ({
    tag: command.tag,
    events: command.events.map((event) => event.tag)
  })),
  reactions: module.reactions.map((reaction) => ({
    tag: reaction.tag,
    on: reaction.on.tag,
    events: reaction.events.map((event) => event.tag)
  })),
  projected: module.projections.flatMap((projection) => projection.events.map((event) => event.tag))
})
