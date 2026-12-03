import { defineConfig } from "oxlint"
import * as ReedOxlint from "@kndwin/reed/ReedOxlint"
import config from "./reed.config.ts"

export default defineConfig(
  await ReedOxlint.make(config, {
    plugins: ["typescript", "unicorn", "oxc", "import"],
    categories: { correctness: "error", suspicious: "warn" },
    ignorePatterns: ["vendor/**", "**/dist/**", "**/node_modules/**"],
    rules: {
      "typescript/no-explicit-any": "off",
      "import/no-unassigned-import": "off",
      "import/default": "off",
      "no-unused-vars": "error",
      eqeqeq: "error",
      curly: ["error", "all"],
      "no-ternary": "error",
      "no-underscore-dangle": ["warn", { allow: ["_tag"] }]
    }
  })
)
