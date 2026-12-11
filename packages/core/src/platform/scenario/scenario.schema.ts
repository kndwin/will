import { Schema } from "effect"

export const RecordedSchema = Schema.Struct({
  tag: Schema.String,
  payload: Schema.Record(Schema.String, Schema.Unknown)
})

export const ResultSchema = Schema.Struct({
  commandId: Schema.String,
  wrote: Schema.Array(RecordedSchema),
  reacted: Schema.Array(RecordedSchema),
  failed: Schema.Array(Schema.String)
})
