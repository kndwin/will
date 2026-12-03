import "./platform/ui/brand.theme.ts"
import { BrowserHost } from "@effect/ui/html"
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { IssueCommand, LoadCommand, PayCommand } from "./feature/invoice-board/invoice-board.command.ts"
import { InvoiceBoard } from "./feature/invoice-board/invoice-board.component.ts"
import { AppClient } from "./platform/api/app-client.service.ts"

const Client = AppClient.layer(`${location.origin}/api`).pipe(Layer.provide(FetchHttpClient.layer))

const Commands = Layer.mergeAll(LoadCommand.layer, IssueCommand.layer, PayCommand.layer).pipe(Layer.provide(Client))

BrowserHost.mount(InvoiceBoard, {}, document.getElementById("root")!).pipe(
  Layer.provide(Commands),
  Layer.launch,
  Effect.runFork
)
