import { Will } from "@will/core/will"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { AppApi } from "./app.http-api.ts"

export const make = () =>
  HttpApiBuilder.group(
    AppApi,
    "log",
    Effect.fn(function* (handlers) {
      const will = yield* Will
      return handlers.handleAll({ read: () => will.log })
    })
  )
