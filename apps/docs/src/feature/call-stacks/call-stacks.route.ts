import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const CallStacksRoute = Route.make("/guide/call-stacks", { search: LookSearchSchema.fields })
