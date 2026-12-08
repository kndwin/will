import { Schema } from "effect"

export const ToolingSchema = Schema.Literals(["effect-sql", "effect-qb", "reylo"])

export const DatabaseSchema = Schema.Literals(["sqlite", "postgres"])

export const AddTableOptionsSchema = Schema.Struct({
  cwd: Schema.String,
  tooling: ToolingSchema,
  database: DatabaseSchema,
  to: Schema.UndefinedOr(Schema.String),
  force: Schema.Boolean
})
