import * as ReedConfig from "@kndwin/reed/ReedConfig"

export default ReedConfig.make({
  workspace: {
    roots: ["packages/*", "apps/docs", "tools/*"],
    sourceDirs: ["src"],
    include: ["**/*.config.ts", "**/alchemy.run.ts", "**/+reed/**/*.ts"],
    ignore: ["**/src/platform/ui/**", "**/*.generated.ts"]
  },
  layout: {
    src: ["main.ts", "main.tsx", "feature/<name>/**", "platform/<name>/**"],
    features: { isolated: true },
    naming: "kebab-case"
  },
  fileKinds: { strict: true, conflicts: "nested-wins" },
  rules: { examples: "every-lint-flagged" }
})
