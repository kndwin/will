import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { SqliteClient } from "@effect/sql-sqlite-node"
import { DurableStreamsServer } from "@warp/server/durable-streams-server"
import { Config, Effect, Layer } from "effect"
import { HttpRouter } from "effect/http"
import { createServer } from "node:http"
import * as Server from "./platform/server/server.make.ts"

const Database = Layer.unwrap(
  Effect.gen(function* () {
    const filename = yield* Config.String("DATABASE_FILE").pipe(Config.withDefault("will-invoices-warp.db"))
    return SqliteClient.layer({ filename })
  })
)

const Streams = Layer.unwrap(
  Effect.gen(function* () {
    const port = yield* Config.Port("WARP_STREAMS_PORT").pipe(Config.withDefault(4447))
    return DurableStreamsServer.layer({ port })
  })
)

const Setup = Layer.effectDiscard(Server.makeMigration())

const Api = Layer.unwrap(
  Effect.gen(function* () {
    const streams = yield* DurableStreamsServer
    const port = yield* Config.Port("PORT").pipe(Config.withDefault(3101))
    const publicStreamsUrl = yield* Config.String("WARP_PUBLIC_STREAMS_URL").pipe(Config.withDefault("/streams"))
    return HttpRouter.serve(Server.make({ streamsUrl: streams.url, publicStreamsUrl })).pipe(
      Layer.provide(NodeHttpServer.layer(createServer, { port }))
    )
  })
)

const Main = Api.pipe(Layer.provide(Setup), Layer.provide(Streams), Layer.provide(Database))

Layer.launch(Main).pipe(NodeRuntime.runMain)
