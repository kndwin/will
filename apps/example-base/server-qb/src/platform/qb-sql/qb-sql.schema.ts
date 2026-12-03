import { Schema } from "effect"

export const RenderedSchema = Schema.Struct({ sql: Schema.String, params: Schema.Array(Schema.Unknown) })
