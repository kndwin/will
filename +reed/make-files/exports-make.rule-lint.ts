import * as RuleLint from "@kndwin/reed/RuleLint"

export const ExportsMakeLint = RuleLint.make({
  id: "exports-make",
  message: "A *.make.ts exports a `make`.",
  pattern: {
    kind: "program",
    not: {
      has: {
        kind: "export_statement",
        has: {
          kind: "lexical_declaration",
          has: { kind: "variable_declarator", has: { field: "name", regex: "^make$" } }
        }
      }
    }
  }
})
