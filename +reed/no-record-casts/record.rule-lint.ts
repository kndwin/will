import * as RuleLint from "@kndwin/reed/RuleLint"

export const RecordCastLint = RuleLint.make({
  id: "record",
  message: "Don't cast to a record of unknowns. Read a field with Predicate.hasProperty, or decode with a Schema.",
  pattern: {
    any: [{ pattern: "$VALUE as Record<string, unknown>" }, { pattern: "$VALUE as Readonly<Record<string, unknown>>" }]
  }
})
