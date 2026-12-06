import { Console, Effect, FileSystem, Path } from "effect"
import type { AddTableOptionsSchema } from "./add.schema.ts"

export const loadRegistryDir = Effect.fn("will/add/loadRegistryDir")(function* () {
  const path = yield* Path.Path
  return path.join(import.meta.dirname, "..", "..", "..", "registry")
})

const appendSchema = Effect.fn("will/add/appendSchema")(function* (
  options: typeof AddTableOptionsSchema.Type,
  recipe: string
) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const target = path.join(options.cwd, options.to ?? path.join("reylo", "schema.sql"))
  const shown = path.relative(options.cwd, target)
  const tables = yield* fs.readFileString(path.join(recipe, "will.sql"))
  const current = yield* fs.readFileString(target).pipe(Effect.orElseSucceed(() => ""))
  if (current.includes("will_commands") && !options.force) {
    yield* Console.log(`exists   ${shown} already has Will's tables (pass --force to add them again)`)
    return []
  }
  yield* fs.makeDirectory(path.dirname(target), { recursive: true })
  yield* fs.writeFileString(target, [current.trimEnd(), tables].filter((part) => part !== "").join("\n\n"))
  yield* Console.log(`added    Will's tables to ${shown}`)
  yield* Console.log("next     reylo migrate new add_will_tables")
  return [shown]
})

const copyFiles = Effect.fn("will/add/copyFiles")(function* (
  options: typeof AddTableOptionsSchema.Type,
  recipe: string
) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const dir = path.join(options.cwd, options.to ?? path.join("src", "platform", "will"))
  const added: Array<string> = []
  for (const file of (yield* fs.readDirectory(recipe)).toSorted()) {
    const target = path.join(dir, file)
    const shown = path.relative(options.cwd, target)
    if ((yield* fs.exists(target)) && !options.force) {
      yield* Console.log(`exists   ${shown} (pass --force to replace it)`)
      continue
    }
    yield* fs.makeDirectory(dir, { recursive: true })
    yield* fs.copyFile(path.join(recipe, file), target)
    yield* Console.log(`added    ${shown}`)
    added.push(shown)
  }
  if (added.length > 0) {
    yield* Console.log("next     list WillMigration first in your Migrator")
  }
  return added
})

export const runAddTable = Effect.fn("will/add/runAddTable")(function* (options: typeof AddTableOptionsSchema.Type) {
  const path = yield* Path.Path
  const recipe = path.join(yield* loadRegistryDir(), "table", `${options.tooling}-${options.database}`)
  if (options.tooling === "reylo") {
    return yield* appendSchema(options, recipe)
  }
  return yield* copyFiles(options, recipe)
})
