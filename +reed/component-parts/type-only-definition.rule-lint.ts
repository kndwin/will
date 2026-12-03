import * as RuleLint from "@kndwin/reed/RuleLint"

const isTypeOnly = (node: any): boolean =>
  node.importKind === "type" ||
  ((node.specifiers ?? []).length > 0 && node.specifiers.every((s: any) => s.importKind === "type"))

export const TypeOnlyDefinitionLint = RuleLint.make({
  id: "type-only-definition",
  message:
    "Import the component with `import type` and take the definition as a parameter: `(def: typeof XDef) => def.view(…)`. A value import is a cycle.",
  check: ({ filename, report }) => {
    if (filename.endsWith(".component.ts")) {
      return {}
    }
    return {
      ImportDeclaration: (node) => {
        if (String(node.source?.value ?? "").endsWith(".component.ts") && !isTypeOnly(node)) {
          report(node)
        }
      }
    }
  }
})
