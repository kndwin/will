import * as Shape from "@warp/schema/shape"
import { CommandRowSchema, EventRowSchema, ReactionRowSchema } from "@will/core/will-schema"

export const CommandShape = Shape.make("will-commands", { params: {}, row: CommandRowSchema, key: "id" })

export const EventShape = Shape.make("will-events", { params: {}, row: EventRowSchema, key: "id" })

export const ReactionShape = Shape.make("will-reactions", { params: {}, row: ReactionRowSchema, key: "id" })
