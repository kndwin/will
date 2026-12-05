import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { SqliteClient } from "@effect/sql-sqlite-node"
import { Config, Effect, Layer } from "effect"
import { HttpRouter } from "effect/http"
import { createServer } from "node:http"
import * as Migration from "./platform/migration/migration.make.ts"
import * as Server from "./platform/server/server.make.ts"

const Database = Layer.unwrap(
  Effect.gen(function* () {
    const filename = yield* Config.String("DATABASE_FILE").pipe(Config.withDefault("will-invoices-qb.db"))
    return SqliteClient.layer({ filename })
  })
)

const Setup = Layer.effectDiscard(Migration.make())

const Api = Layer.unwrap(
  Effect.gen(function* () {
    const port = yield* Config.Port("PORT").pipe(Config.withDefault(3102))
    return HttpRouter.serve(Server.make()).pipe(Layer.provide(NodeHttpServer.layer(createServer, { port })))
  })
)

const Main = Api.pipe(Layer.provide(Setup), Layer.provide(Database))

Layer.launch(Main).pipe(NodeRuntime.runMain)
