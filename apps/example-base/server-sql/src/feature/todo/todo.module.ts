import * as Module from "@will/core/module"
import { AddTodoCommandHandler, CompleteTodoCommandHandler } from "./todo.command-handler.ts"
import { ListProjection, NotificationProjection, TodoProjection } from "./todo.projection.ts"
import {
  CloseListReactionHandler,
  NotifyAssigneeReactionHandler,
  NotifyListReactionHandler
} from "./todo.reaction-handler.ts"

export const TodoModule = Module.make("todo", {
  commands: [AddTodoCommandHandler, CompleteTodoCommandHandler],
  projections: [TodoProjection, ListProjection, NotificationProjection],
  reactions: [NotifyAssigneeReactionHandler, CloseListReactionHandler, NotifyListReactionHandler]
})
