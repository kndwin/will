import { Effect, Layer, Schedule } from "effect"
import { SqlClient } from "effect/sql"
import * as TodoNotify from "./todo-notify.make.ts"
import { TodoNotifier } from "./todo-notifier.service.ts"
import { ListCompletedEvent } from "./todo.event.make.ts"
import { CloseListReaction, NotifyAssigneeReaction, NotifyListReaction } from "./todo.reaction.make.ts"

export const NotifyAssigneeReactionHandler = Layer.effect(
  NotifyAssigneeReaction,
  Effect.gen(function* () {
    const notifier = yield* TodoNotifier
    return ({ cause }) =>
      Effect.map(
        TodoNotify.make(notifier, {
          notificationId: `${cause.id}:${cause.payload.assignee}`,
          recipient: cause.payload.assignee,
          text: `You were given "${cause.payload.title}".`
        }),
        (event) => [event]
      )
  })
).pipe(NotifyAssigneeReaction.durable({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }))

export const CloseListReactionHandler = Layer.succeed(CloseListReaction, ({ cause }) =>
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

export const NotifyListReactionHandler = Layer.effect(
  NotifyListReaction,
  Effect.gen(function* () {
    const notifier = yield* TodoNotifier
    return ({ cause }) =>
      Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient
        const rows = yield* sql<{ readonly assignee: string }>`
          SELECT DISTINCT assignee FROM todos WHERE "listId" = ${cause.payload.listId} ORDER BY assignee`
        return yield* Effect.forEach(rows, (row) =>
          TodoNotify.make(notifier, {
            notificationId: `${cause.id}:${row.assignee}`,
            recipient: row.assignee,
            text: `Everything on ${cause.payload.listId} is done.`
          })
        )
      })
  })
).pipe(NotifyListReaction.durable({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }))
