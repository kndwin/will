import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const ModulesRoute = Route.make("/guide/modules", { search: LookSearchSchema.fields })
