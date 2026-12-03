import { Route } from "@effect/ui"
import { LookSearchSchema } from "../../platform/look/look.schema.ts"

export const IntroductionRoute = Route.make("/", { search: LookSearchSchema.fields })
