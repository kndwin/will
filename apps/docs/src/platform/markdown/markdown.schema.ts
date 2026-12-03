import { Schema } from "effect"
import { LookSearchSchema } from "../look/look.schema.ts"
import { AppRoute } from "../app/app.route.ts"

export const GetMarkdownPathInputSchema = Schema.Struct({ route: AppRoute })

export const GetNotFoundShellInputSchema = Schema.Struct({ shell: Schema.String })

export const GetRedirectsFileInputSchema = Schema.Struct({
  redirects: Schema.Array(Schema.Struct({ from: Schema.String, to: Schema.String }))
})

export const GetShellFilesInputSchema = Schema.Struct({ search: LookSearchSchema, shell: Schema.String })
