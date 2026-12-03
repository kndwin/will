import { Router, Subscription } from "@effect/ui"
import { Match, Stream } from "effect"
import type { AppDef } from "./app.component.ts"
import { AppRoute } from "./app.route.ts"
import { AppMessageSchema } from "./app.schema.ts"

const darkQuery = "(prefers-color-scheme: dark)"

const getModeOf = (dark: boolean) =>
  Match.value(dark).pipe(
    Match.when(true, () => "dark" as const),
    Match.orElse(() => "light" as const)
  )

const systemModes = Stream.suspend(() =>
  Stream.fromEventListener<MediaQueryListEvent>(globalThis.matchMedia(darkQuery), "change")
).pipe(Stream.map((event) => AppMessageSchema.ChangedSystemMode({ mode: getModeOf(event.matches) })))

export const subscriptions = (def: typeof AppDef) =>
  def.subscriptions(({ model }) => [
    Router.subscription(AppRoute, model.route, (route) => AppMessageSchema.ChangedRoute({ route })),
    Subscription.make("system-mode", systemModes)
  ])
