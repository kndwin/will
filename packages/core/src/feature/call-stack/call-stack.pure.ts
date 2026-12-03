import { Match } from "effect"
import type {
  GetDeclaredStacksInputSchema,
  GetGraphIssuesInputSchema,
  GetRecordedStackInputSchema,
  GetStackTextInputSchema,
  GraphIssueSchema,
  ModuleGraphSchema,
  StackLineSchema
} from "./call-stack.schema.ts"

const getProjectedNote = (graph: typeof ModuleGraphSchema.Type, tag: string) =>
  Match.value(graph.projected.includes(tag)).pipe(
    Match.when(true, () => "projected"),
    Match.orElse(() => "")
  )

const getDurableNote = (durable: boolean) =>
  Match.value(durable).pipe(
    Match.when(true, () => "durable"),
    Match.orElse(() => "")
  )

const getEventLines = (
  graph: typeof ModuleGraphSchema.Type,
  tag: string,
  depth: number,
  seen: ReadonlyArray<string>
): ReadonlyArray<typeof StackLineSchema.Type> => [
  { depth, kind: "event", tag, note: getProjectedNote(graph, tag) },
  ...graph.reactions
    .filter((reaction) => reaction.on === tag)
    .flatMap((reaction): ReadonlyArray<typeof StackLineSchema.Type> => {
      const line: typeof StackLineSchema.Type = {
        depth: depth + 1,
        kind: "reaction",
        tag: reaction.tag,
        note: getDurableNote(reaction.durable)
      }
      if (seen.includes(reaction.tag)) {
        return [{ ...line, note: "loops" }]
      }
      return [
        line,
        ...reaction.events.flatMap((event) => getEventLines(graph, event, depth + 2, [...seen, reaction.tag]))
      ]
    })
]

export const getDeclaredStacks = ({ graph }: typeof GetDeclaredStacksInputSchema.Type) =>
  graph.commands.map((command): ReadonlyArray<typeof StackLineSchema.Type> => [
    { depth: 0, kind: "command", tag: command.tag, note: "" },
    ...command.events.flatMap((event) => getEventLines(graph, event, 1, []))
  ])

export const getGraphIssues = ({
  graph
}: typeof GetGraphIssuesInputSchema.Type): ReadonlyArray<typeof GraphIssueSchema.Type> => {
  const written = [
    ...new Set([
      ...graph.commands.flatMap((command) => command.events),
      ...graph.reactions.flatMap((reaction) => reaction.events)
    ])
  ]
  const idle = written
    .filter((tag) => !graph.projected.includes(tag) && !graph.reactions.some((reaction) => reaction.on === tag))
    .map((tag) => ({
      kind: "event-without-effect" as const,
      tag,
      message: `${tag} has no projection and no reaction, so writing it changes nothing.`
    }))
  const loops = [
    ...new Set(
      getDeclaredStacks({ graph })
        .flat()
        .filter((line) => line.note === "loops")
        .map((line) => line.tag)
    )
  ].map((tag) => ({
    kind: "reaction-loop" as const,
    tag,
    message: `${tag} leads back to the event that triggers it.`
  }))
  return [...idle, ...loops]
}

export const getRecordedStack = ({
  command,
  events,
  reactions
}: typeof GetRecordedStackInputSchema.Type): ReadonlyArray<typeof StackLineSchema.Type> => {
  const getLines = (reactionId: string | null, depth: number): ReadonlyArray<typeof StackLineSchema.Type> =>
    events
      .filter((event) => event.commandId === command.id && event.reactionId === reactionId)
      .flatMap((event): ReadonlyArray<typeof StackLineSchema.Type> => [
        { depth, kind: "event", tag: event.tag, note: "" },
        ...reactions
          .filter((reaction) => reaction.eventId === event.id)
          .flatMap((reaction): ReadonlyArray<typeof StackLineSchema.Type> => [
            { depth: depth + 1, kind: "reaction", tag: reaction.tag, note: reaction.status },
            ...getLines(reaction.id, depth + 2)
          ])
      ])
  return [{ depth: 0, kind: "command", tag: command.tag, note: "" }, ...getLines(null, 1)]
}

export const getStackText = ({ lines }: typeof GetStackTextInputSchema.Type) =>
  lines
    .map((line) => {
      const indent = Match.value(line.depth).pipe(
        Match.when(0, () => ""),
        Match.orElse((depth) => `${"   ".repeat(depth - 1)}└─ `)
      )
      return [`${indent}${line.tag}`.padEnd(32), line.kind.padEnd(9), line.note].join(" ").trimEnd()
    })
    .join("\n")
