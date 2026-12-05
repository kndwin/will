import { AppApi } from "@will/example-warp-server/app-http-api"
import { Context, flow, Layer } from "effect"
import { HttpClient, HttpClientRequest } from "effect/http"
import { HttpApiClient } from "effect/http-api"

export class AppClient extends Context.Service<AppClient, HttpApiClient.ForApi<typeof AppApi>>()(
  "@will/example-warp-client/AppClient"
) {
  static readonly layer = (baseUrl: string) =>
    Layer.effect(
      AppClient,
      HttpApiClient.make(AppApi, {
        transformClient: HttpClient.mapRequest(flow(HttpClientRequest.prependUrl(baseUrl)))
      })
    )
}
