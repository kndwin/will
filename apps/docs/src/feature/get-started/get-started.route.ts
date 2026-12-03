import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const GetStartedRoute = Route.make("/guide/get-started", { search: LookSearchSchema.fields })
