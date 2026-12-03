import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const ReactionsRoute = Route.make("/guide/reactions", { search: LookSearchSchema.fields })
