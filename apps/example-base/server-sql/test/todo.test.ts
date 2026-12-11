import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { getDeclaredStacks, getGraphIssues, getRecordedStack, getStackText } from "@will/core/call-stack"
import { Will } from "@will/core/will"
import { Effect, Layer } from "effect"
import { SqlClient } from "effect/sql"
import { AddTodoCommand, CompleteTodoCommand } from "../src/feature/todo/todo.command.make.ts"
import {
  CloseListReaction,
  NotifyAssigneeReaction,
  NotifyListReaction
} from "../src/feature/todo/todo.reaction.make.ts"
import * as Migration from "../src/platform/migration/migration.make.ts"
import * as Server from "../src/platform/server/server.make.ts"

const TestLayer = Server.makeWill({ unreachable: ["bo"] }).pipe(
  Layer.provideMerge(Layer.effectDiscard(Migration.make())),
  Layer.provideMerge(SqliteClient.layer({ filename: ":memory:" }))
)

describe("the todo module", () => {
  it("declares a chain from completing a todo to notifying the list", () => {
    // Arrange
    const graph = Will.makeGraph({
      commands: [AddTodoCommand, CompleteTodoCommand],
      reactions: [NotifyAssigneeReaction, CloseListReaction, NotifyListReaction]
    })
    // Act
    const issues = getGraphIssues({ graph })
    const stacks = getDeclaredStacks({ graph }).map((lines) => getStackText({ lines }))
    // Assert
    assert.deepStrictEqual(issues, [])
    assert.strictEqual(
      stacks[1],
      [
        "CompleteTodo                     command",
        "└─ TodoCompleted                 event",
        "   └─ CloseList                  reaction",
        "      └─ ListCompleted           event",
        "         └─ NotifyList           reaction",
        "            └─ NotificationSent  event",
        "            └─ NotificationFailed event"
      ].join("\n")
    )
  })

  it.live("records the chain: the last todo closes the list, which notifies everyone on it", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      yield* will.dispatch(AddTodoCommand, { todoId: "t1", listId: "launch", title: "Write docs", assignee: "ana" })
      yield* will.dispatch(AddTodoCommand, { todoId: "t2", listId: "launch", title: "Ship it", assignee: "bo" })
      yield* will.dispatch(CompleteTodoCommand, { todoId: "t1" })
      // Act
      const last = yield* will.dispatch(CompleteTodoCommand, { todoId: "t2" })
      yield* will.idle
      const log = yield* will.log
      const texts = log.commands.map((command) =>
        getStackText({ lines: getRecordedStack({ command, events: log.events, reactions: log.reactions }) })
      )
      const notifications = yield* sql`SELECT recipient, status, reason FROM notifications ORDER BY rowid`
      // Assert
      assert.strictEqual(
        texts[log.commands.findIndex((command) => command.id === last.commandId)],
        [
          "CompleteTodo                     command",
          "└─ TodoCompleted                 event",
          "   └─ CloseList                  reaction  done",
          "      └─ ListCompleted           event",
          "         └─ NotifyList           reaction  done",
          "            └─ NotificationSent  event",
          "            └─ NotificationFailed event"
        ].join("\n")
      )
      assert.deepStrictEqual(notifications, [
        { recipient: "ana", status: "sent", reason: "" },
        { recipient: "bo", status: "failed", reason: "bo can't be reached." },
        { recipient: "ana", status: "sent", reason: "" },
        { recipient: "bo", status: "failed", reason: "bo can't be reached." }
      ])
    }).pipe(Effect.provide(TestLayer))
  )

  it.effect("refuses a todo on a list that is already complete", () =>
    Effect.gen(function* () {
      // Arrange
      const will = yield* Will
      yield* will.dispatch(AddTodoCommand, { todoId: "t1", listId: "launch", title: "Ship it", assignee: "bo" })
      yield* will.dispatch(CompleteTodoCommand, { todoId: "t1" })
      yield* will.idle
      // Act
      const error = yield* Effect.flip(
        will.dispatch(AddTodoCommand, { todoId: "t2", listId: "launch", title: "One more", assignee: "bo" })
      )
      // Assert
      assert.strictEqual(error._tag, "TodoListCompleteError")
    }).pipe(Effect.provide(TestLayer))
  )
})
