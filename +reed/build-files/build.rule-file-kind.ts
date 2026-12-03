import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const BuildFileKind = RuleFileKind.make({
  suffix: ".build.ts",
  exports: {
    functions: /^(make|load|run|compile|watch|scan)([A-Z]\w*)?$/,
    expected: "make…, load…, run…, compile…, watch… or scan…"
  }
})
