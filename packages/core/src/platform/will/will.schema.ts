import { Schema } from "effect"

export const CommandRowSchema = Schema.Struct({
  id: Schema.String,
  tag: Schema.String,
  payload: Schema.String,
  createdAt: Schema.Number
})

export const EventRowSchema = Schema.Struct({
  id: Schema.String,
  tag: Schema.String,
  key: Schema.String,
  payload: Schema.String,
  commandId: Schema.String,
  reactionId: Schema.NullOr(Schema.String),
  createdAt: Schema.Number
})

export const ReactionRowSchema = Schema.Struct({
  id: Schema.String,
  tag: Schema.String,
  eventId: Schema.String,
  commandId: Schema.String,
  status: Schema.Literals(["pending", "running", "done", "failed"]),
  error: Schema.NullOr(Schema.String),
  createdAt: Schema.Number
})

export const WrittenEventSchema = Schema.Struct({ _tag: Schema.String, payload: Schema.Unknown })

export const AppendedEventSchema = Schema.Struct({
  id: Schema.String,
  tag: Schema.String,
  commandId: Schema.String,
  payload: Schema.Unknown
})

export const LogSchema = Schema.Struct({
  commands: Schema.Array(CommandRowSchema),
  events: Schema.Array(EventRowSchema),
  reactions: Schema.Array(ReactionRowSchema)
})

export const DispatchedSchema = Schema.Struct({
  commandId: Schema.String,
  events: Schema.Array(Schema.Struct({ id: Schema.String, tag: Schema.String }))
})

export class UnknownCommandError extends Schema.TaggedError<UnknownCommandError>()("UnknownCommandError", {
  tag: Schema.String
}) {}

export class UnknownEventError extends Schema.TaggedError<UnknownEventError>()("UnknownEventError", {
  tag: Schema.String
}) {}
