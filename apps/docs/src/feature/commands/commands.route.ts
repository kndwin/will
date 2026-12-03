import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const CommandsRoute = Route.make("/guide/commands", { search: LookSearchSchema.fields })
