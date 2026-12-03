import * as SqlShape from "@warp/server/sql-shape"
import { CommandShape, EventShape, ReactionShape } from "./log.shape.ts"

export const CommandShapeSource = SqlShape.make(CommandShape, {
  table: "will_commands",
  whereSql: (sql) => sql`1 = 1`
})

export const EventShapeSource = SqlShape.make(EventShape, { table: "will_events", whereSql: (sql) => sql`1 = 1` })

export const ReactionShapeSource = SqlShape.make(ReactionShape, {
  table: "will_reactions",
  whereSql: (sql) => sql`1 = 1`
})
