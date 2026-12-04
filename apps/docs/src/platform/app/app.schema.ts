import { UiSchema } from "@effect/ui"
import { Schema } from "effect"
import { LookSearchSchema, ModeSchema } from "../look/look.schema.ts"
import { AppRoute } from "./app.route.ts"

export const AppPropsSchema = Schema.Struct({ route: AppRoute, initialSystem: ModeSchema })

export const AppModelSchema = Schema.Struct({
  route: AppRoute,
  menu: Schema.Boolean,
  system: ModeSchema,
  copied: Schema.Boolean
})

export class CopyPageFailedError extends Schema.TaggedError<CopyPageFailedError>()("CopyPageFailedError", {}) {}

export const AppMessageSchema = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  PressedMode: {},
  ChangedSystemMode: { mode: ModeSchema },
  PressedMenu: {},
  PressedCopyPage: {},
  CopiedPage: {},
  CopyPageFailed: {},
  ClearedCopiedPage: {}
})

export const GetPagesInputSchema = Schema.Struct({ search: LookSearchSchema })
