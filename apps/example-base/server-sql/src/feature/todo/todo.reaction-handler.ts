import * as Durable from "@will/core/durable"
import * as ReactionHandler from "@will/core/reaction-handler"
import { Effect, Schedule } from "effect"
import { SqlClient } from "effect/sql"
import * as TodoNotify from "./todo-notify.make.ts"
import { ListCompletedEvent } from "./todo.event.ts"
import { CloseListReaction, NotifyAssigneeReaction, NotifyListReaction } from "./todo.reaction.ts"

export const NotifyAssigneeReactionHandler = ReactionHandler.make(NotifyAssigneeReaction, ({ cause }) =>
  Effect.map(
    TodoNotify.make({
      notificationId: `${cause.id}:${cause.payload.assignee}`,
      recipient: cause.payload.assignee,
      text: `You were given "${cause.payload.title}".`
    }),
    (event) => [event]
  )
).pipe(Durable.make({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }))

export const CloseListReactionHandler = ReactionHandler.make(CloseListReaction, ({ cause }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const open = yield* sql`SELECT id FROM todos WHERE "listId" = ${cause.payload.listId} AND status = 'open'`
    const closed = yield* sql`SELECT id FROM completed_lists WHERE id = ${cause.payload.listId}`
    if (open.length > 0 || closed.length > 0) {
      return []
    }
    return [ListCompletedEvent.make({ listId: cause.payload.listId })]
  })
)

export const NotifyListReactionHandler = ReactionHandler.make(NotifyListReaction, ({ cause }) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient
    const rows = yield* sql<{ readonly assignee: string }>`
      SELECT DISTINCT assignee FROM todos WHERE "listId" = ${cause.payload.listId} ORDER BY assignee`
    return yield* Effect.forEach(rows, (row) =>
      TodoNotify.make({
        notificationId: `${cause.id}:${row.assignee}`,
        recipient: row.assignee,
        text: `Everything on ${cause.payload.listId} is done.`
      })
    )
  })
).pipe(Durable.make({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }))
