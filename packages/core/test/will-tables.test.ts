import { assert, describe, it } from "@effect/vitest"
import { readFileSync } from "node:fs"
import { WillTablesConstant } from "../src/platform/migration/will-tables.constant.ts"

const read = (name: string) => readFileSync(new URL(`../sql/${name}.sql`, import.meta.url), "utf8")

describe("Will's tables", () => {
  it("ships the same statements as SQL files as its migrations run", () => {
    // Arrange
    const expected = {
      sqlite: `${WillTablesConstant.sqlite.join(";\n\n")};\n`,
      postgres: `${WillTablesConstant.postgres.join(";\n\n")};\n`
    }
    // Act
    const files = { sqlite: read("sqlite"), postgres: read("postgres") }
    // Assert
    assert.deepStrictEqual(files, expected)
  })
})
