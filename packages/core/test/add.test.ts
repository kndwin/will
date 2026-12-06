import { NodeServices } from "@effect/platform-node"
import { assert, describe, it } from "@effect/vitest"
import { Effect, FileSystem, Path } from "effect"
import { runAddTable } from "../src/feature/add/add.build.ts"

describe("will add table", () => {
  it.effect("copies the recipe once, and keeps your edits unless forced", () =>
    Effect.gen(function* () {
      // Arrange
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const cwd = yield* fs.makeTempDirectoryScoped()
      const options = { cwd, tooling: "effect-qb", database: "postgres", to: undefined, force: false } as const
      // Act
      const first = yield* runAddTable(options)
      const second = yield* runAddTable(options)
      const forced = yield* runAddTable({ ...options, force: true })
      const migration = yield* fs.readFileString(path.join(cwd, "src/platform/will/will.migration.ts"))
      // Assert
      assert.deepStrictEqual(
        [first, second, forced],
        [
          ["src/platform/will/will.migration.ts", "src/platform/will/will.table.ts"],
          [],
          ["src/platform/will/will.migration.ts", "src/platform/will/will.table.ts"]
        ]
      )
      assert.include(migration, "effect-qb/postgres")
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer))
  )

  it.effect("adds the tables to a reylo schema after what is already there", () =>
    Effect.gen(function* () {
      // Arrange
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const cwd = yield* fs.makeTempDirectoryScoped()
      yield* fs.makeDirectory(path.join(cwd, "reylo"))
      yield* fs.writeFileString(path.join(cwd, "reylo/schema.sql"), "create table notes (id text primary key);\n")
      const options = { cwd, tooling: "reylo", database: "sqlite", to: undefined, force: false } as const
      // Act
      const first = yield* runAddTable(options)
      const second = yield* runAddTable(options)
      const schema = yield* fs.readFileString(path.join(cwd, "reylo/schema.sql"))
      // Assert
      assert.deepStrictEqual([first, second], [["reylo/schema.sql"], []])
      assert.match(schema, /^create table notes[^]*CREATE TABLE will_commands[^]*CREATE TABLE will_reactions/)
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer))
  )
})
