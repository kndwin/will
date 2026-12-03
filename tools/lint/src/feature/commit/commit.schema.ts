import { Schema } from "effect"

export const CommitTypeSchema = Schema.Literals([
  "feat",
  "fix",
  "docs",
  "style",
  "refactor",
  "perf",
  "test",
  "build",
  "ci",
  "chore",
  "revert"
])

export const SubjectInputSchema = Schema.Struct({ subject: Schema.String })

export const PushInputSchema = Schema.Struct({ input: Schema.String })
