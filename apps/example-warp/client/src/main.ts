import "./platform/ui/brand.theme.ts"
import { BrowserHost } from "@effect/ui/html"
import { WarpClient } from "@warp/client/warp-client"
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import {
  CommandCollection,
  EventCollection,
  InvoiceCollection,
  ReactionCollection
} from "./feature/invoice-board/invoice-board.collection.ts"
import { IssueCommand, PayCommand } from "./feature/invoice-board/invoice-board.command.ts"
import { InvoiceBoard } from "./feature/invoice-board/invoice-board.component.ts"
import { AppClient } from "./platform/api/app-client.service.ts"

const api = `${location.origin}/api`

const Clients = Layer.mergeAll(WarpClient.layer({ baseUrl: api }), AppClient.layer(api)).pipe(
  Layer.provideMerge(FetchHttpClient.layer)
)

const Collections = Layer.mergeAll(
  InvoiceCollection.layer({}),
  CommandCollection.layer({}),
  EventCollection.layer({}),
  ReactionCollection.layer({})
).pipe(Layer.provide(Clients))

const Commands = Layer.mergeAll(IssueCommand.layer, PayCommand.layer).pipe(Layer.provide(Clients))

BrowserHost.mount(InvoiceBoard, {}, document.getElementById("root")!).pipe(
  Layer.provide(Commands),
  Layer.provide(Collections),
  Layer.launch,
  Effect.runFork
)
