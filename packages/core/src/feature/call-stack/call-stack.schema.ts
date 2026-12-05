import { Schema } from "effect"

export const GraphCommandSchema = Schema.Struct({ tag: Schema.String, events: Schema.Array(Schema.String) })

export const GraphReactionSchema = Schema.Struct({
  tag: Schema.String,
  on: Schema.String,
  events: Schema.Array(Schema.String),
  durable: Schema.Boolean
})

export const ModuleGraphSchema = Schema.Struct({
  name: Schema.String,
  commands: Schema.Array(GraphCommandSchema),
  reactions: Schema.Array(GraphReactionSchema),
  projected: Schema.Array(Schema.String)
})

export const StackLineSchema = Schema.Struct({
  depth: Schema.Number,
  kind: Schema.Literals(["command", "event", "reaction"]),
  tag: Schema.String,
  note: Schema.String
})

export const GraphIssueSchema = Schema.Struct({
  kind: Schema.Literals(["event-without-effect", "reaction-loop"]),
  tag: Schema.String,
  message: Schema.String
})

export const GetDeclaredStacksInputSchema = Schema.Struct({ graph: ModuleGraphSchema })

export const GetGraphIssuesInputSchema = Schema.Struct({ graph: ModuleGraphSchema })

export const LogCommandSchema = Schema.Struct({ id: Schema.String, tag: Schema.String })

export const LogEventSchema = Schema.Struct({
  id: Schema.String,
  tag: Schema.String,
  commandId: Schema.String,
  reactionId: Schema.NullOr(Schema.String)
})

export const LogReactionSchema = Schema.Struct({
  id: Schema.String,
  tag: Schema.String,
  eventId: Schema.String,
  status: Schema.String
})

export const GetRecordedStackInputSchema = Schema.Struct({
  command: LogCommandSchema,
  events: Schema.Array(LogEventSchema),
  reactions: Schema.Array(LogReactionSchema)
})

export const GetStackTextInputSchema = Schema.Struct({ lines: Schema.Array(StackLineSchema) })
