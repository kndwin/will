import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const GlossaryRoute = Route.make("/reference/glossary", { search: LookSearchSchema.fields })
