import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const EventsRoute = Route.make("/guide/events", { search: LookSearchSchema.fields })
