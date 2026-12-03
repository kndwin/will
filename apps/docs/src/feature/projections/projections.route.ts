import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const ProjectionsRoute = Route.make("/guide/projections", { search: LookSearchSchema.fields })
