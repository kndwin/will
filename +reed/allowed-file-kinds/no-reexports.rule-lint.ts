import * as RuleLint from "@kndwin/reed/RuleLint"

export const NoReexportsLint = RuleLint.make({
  id: "no-reexports",
  message: "No re-exports or barrels. Import from the file that defines the thing.",
  pattern: { kind: "export_statement", has: { field: "source", kind: "string" } }
})
