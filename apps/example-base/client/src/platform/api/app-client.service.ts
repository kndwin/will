import { AppApi } from "@will/example-base-shared/app-http-api"
import { Context, flow, Layer } from "effect"
import { HttpClient, HttpClientRequest } from "effect/http"
import { HttpApiClient } from "effect/http-api"

export class AppClient extends Context.Service<AppClient, HttpApiClient.ForApi<typeof AppApi>>()(
  "@will/example-base-client/AppClient"
) {
  static readonly layer = (baseUrl: string) =>
    Layer.effect(
      AppClient,
      HttpApiClient.make(AppApi, {
        transformClient: HttpClient.mapRequest(flow(HttpClientRequest.prependUrl(baseUrl)))
      })
    )
}
