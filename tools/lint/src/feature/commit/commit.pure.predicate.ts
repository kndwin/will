import { CommitTypeSchema, type SubjectInputSchema } from "./commit.schema.ts"

const subjectPattern = new RegExp(`^(${CommitTypeSchema.literals.join("|")})(\\([a-z0-9./-]+\\))?!?: \\S.*$`)

export const isConventionalSubject = ({ subject }: typeof SubjectInputSchema.Type): boolean =>
  subjectPattern.test(subject)
