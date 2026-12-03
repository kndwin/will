import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const DesignNotesRoute = Route.make("/reference/design-notes", { search: LookSearchSchema.fields })
