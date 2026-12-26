import { Schema } from "effect"

export const GetLoggedPayloadInputSchema = Schema.Struct({
  payload: Schema.Unknown,
  encoded: Schema.Unknown
})
