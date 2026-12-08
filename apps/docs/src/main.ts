import "./platform/ui/brand.theme.ts"
import { Router } from "@effect/ui"
import { BrowserHost, BrowserRouter } from "@effect/ui/html"
import { Effect, Layer, Match } from "effect"
import { CopyPageCommand } from "./platform/app/app.command.ts"
import { App } from "./platform/app/app.component.ts"
import { AppRoute } from "./platform/app/app.route.ts"

const initialSystem = Match.value(globalThis.matchMedia("(prefers-color-scheme: dark)").matches).pipe(
  Match.when(true, () => "dark" as const),
  Match.orElse(() => "light" as const)
)

BrowserHost.mount(
  App,
  Effect.map(Router.props(AppRoute), (props) => ({ ...props, initialSystem })),
  document.getElementById("root")!
).pipe(
  Layer.provide(CopyPageCommand.layer),
  Layer.provide(BrowserRouter.layer({ routes: AppRoute })),
  Layer.launch,
  Effect.runFork
)
