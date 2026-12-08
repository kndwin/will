import { assert, describe, it } from "@effect/vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dirname, "../../..")

const read = (path: string) => readFileSync(join(root, path), "utf8")

const copies = [
  ["effect-sql-sqlite/will.migration.ts", "apps/example-base/server-sql/src/platform/will/will.migration.ts"],
  ["effect-sql-sqlite/will.migration.ts", "apps/example-warp/server/src/platform/will/will.migration.ts"],
  ["effect-qb-sqlite/will.migration.ts", "apps/example-base/server-qb/src/platform/will/will.migration.ts"],
  ["effect-qb-sqlite/will.table.ts", "apps/example-base/server-qb/src/platform/will/will.table.ts"]
] as const

describe("recipes", () => {
  it("are what the examples have, so `will add table` gives what the examples run", () => {
    // Arrange
    const recipes = copies.map(([recipe]) => read(join("packages/core/registry/table", recipe)))
    // Act
    const examples = copies.map(([, example]) => read(example))
    // Assert
    assert.deepStrictEqual(examples, recipes)
  })

  it("puts the reylo recipe in the reylo example's schema", () => {
    // Arrange
    const recipe = read("packages/core/registry/table/reylo-sqlite/will.sql")
    // Act
    const schema = read("apps/example-base/server-reylo/reylo/schema.sql")
    // Assert
    assert.include(schema, recipe)
  })
})
