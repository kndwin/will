import { Schema } from "effect"

export const ModeSchema = Schema.Literals(["light", "dark"])

export const LookSearchSchema = Schema.Struct({ mode: Schema.optionalKey(ModeSchema) })

export const GetOtherModeInputSchema = Schema.Struct({ mode: ModeSchema })

export const GetModeInputSchema = Schema.Struct({ chosen: Schema.optional(ModeSchema), system: ModeSchema })
