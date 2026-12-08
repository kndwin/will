import { NodeRuntime, NodeServices } from "@effect/platform-node"
import { Effect, Option } from "effect"
import { Command, Flag } from "effect/cli"
import { runAddTable } from "../../feature/add/add.build.ts"

const table = Command.make(
  "table",
  {
    tooling: Flag.Literals("with", ["effect-sql", "effect-qb", "reylo"]).pipe(
      Flag.withDescription("What creates your tables: an effect/sql Migrator, effect-qb, or reylo migrations."),
      Flag.withDefault("effect-sql")
    ),
    database: Flag.Literals("database", ["sqlite", "postgres"]).pipe(
      Flag.withDescription("The database the tables are for."),
      Flag.withDefault("sqlite")
    ),
    to: Flag.String("to").pipe(
      Flag.withDescription("Where the recipe goes. Default: src/platform/will, or reylo/schema.sql with reylo."),
      Flag.optional
    ),
    force: Flag.Boolean("force").pipe(
      Flag.withDescription("Replace what you already have. Without it, your edits are kept."),
      Flag.withDefault(false)
    )
  },
  (options) =>
    runAddTable({
      cwd: process.cwd(),
      tooling: options.tooling,
      database: options.database,
      to: Option.getOrUndefined(options.to),
      force: options.force
    }).pipe(Effect.asVoid)
).pipe(
  Command.withDescription(
    "Copy the recipe for Will's own tables (will_commands, will_events, will_reactions). It's yours afterwards."
  )
)

const add = Command.make("add").pipe(
  Command.withDescription("Copy a recipe from Will into your project."),
  Command.withSubcommands([table])
)

const will = Command.make("will").pipe(
  Command.withDescription("Commands, events and reactions for Effect."),
  Command.withSubcommands([add])
)

Command.run(will, { version: "0.0.0" }).pipe(Effect.provide(NodeServices.layer), NodeRuntime.runMain)
