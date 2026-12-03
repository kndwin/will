import { WarpGroup } from "@warp/schema/protocol"
import { CommandsGroup } from "@will/example-base-shared/app-http-api"
import { HttpApi } from "effect/http-api"

export const AppApi = HttpApi.make("invoices").add(CommandsGroup).add(WarpGroup)
