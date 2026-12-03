import { SqliteClient } from "@effect/sql-sqlite-node"
import { assert, describe, it } from "@effect/vitest"
import { getDeclaredStacks, getGraphIssues, getRecordedStack, getStackText } from "@will/core/call-stack"
import * as Module from "@will/core/module"
import { Will } from "@will/core/will"
import { Effect, Layer } from "effect"
import { SqlClient } from "effect/sql"
import { AddTodoCommand, CompleteTodoCommand } from "../src/feature/todo/todo.command.ts"
import { TodoModule } from "../src/feature/todo/todo.module.ts"
import * as Server from "../src/platform/server/server.make.ts"

const TestLayer = Server.makeWill().pipe(
  Layer.provideMerge(Layer.effectDiscard(Server.makeMigration())),
  Layer.provideMerge(SqliteClient.layer({ filename: ":memory:" }))
)

describe("the todo module", () => {
  it("declares a chain from completing a todo to notifying the list", () => {
    // Arrange
    const graph = Module.makeGraph(TodoModule)
    // Act
    const issues = getGraphIssues({ graph })
    const stacks = getDeclaredStacks({ graph }).map((lines) => getStackText({ lines }))
    // Assert
    assert.deepStrictEqual(issues, [])
    assert.strictEqual(
      stacks[1],
      [
        "CompleteTodo                     command",
        "└─ TodoCompleted                 event     projected",
        "   └─ CloseList                  reaction",
        "      └─ ListCompleted           event     projected",
        "         └─ NotifyList           reaction",
        "            └─ NotificationSent  event     projected"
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
      const notifications = yield* sql`SELECT recipient, text FROM notifications ORDER BY rowid`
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
          "            └─ NotificationSent  event"
        ].join("\n")
      )
      assert.deepStrictEqual(notifications, [
        { recipient: "ana", text: 'You were given "Write docs".' },
        { recipient: "bo", text: 'You were given "Ship it".' },
        { recipient: "ana", text: "Everything on launch is done." },
        { recipient: "bo", text: "Everything on launch is done." }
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
      assert.strictEqual(error._tag, "TodoRejected")
    }).pipe(Effect.provide(TestLayer))
  )
})
