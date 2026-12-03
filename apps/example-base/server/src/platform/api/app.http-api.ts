import { LogSchema } from "@will/core/will-schema"
import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api"
import { InvoicesGroup } from "../../feature/invoice/invoice.http-api.ts"

export const LogGroup = HttpApiGroup.make("log").add(HttpApiEndpoint.get("read", "/log", { success: LogSchema }))

export const AppApi = HttpApi.make("invoices").add(InvoicesGroup).add(LogGroup)
