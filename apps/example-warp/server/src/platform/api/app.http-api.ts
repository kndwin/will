import { WarpGroup } from "@warp/schema/protocol"
import { InvoicesGroup } from "@will/example-base-server/invoice-http-api"
import { LogGroup } from "@will/example-base-server/app-http-api"
import { HttpApi } from "effect/http-api"

export const AppApi = HttpApi.make("invoices").add(InvoicesGroup).add(LogGroup).add(WarpGroup)
