import * as Module from "@will/core/module"
import { AddTodoCommand, CompleteTodoCommand } from "./todo.command.ts"
import { ListProjection, NotificationProjection, TodoProjection } from "./todo.projection.ts"
import { CloseListReaction, NotifyAssigneeReaction, NotifyListReaction } from "./todo.reaction.ts"

export const TodoModule = Module.make("todo", {
  commands: [AddTodoCommand, CompleteTodoCommand],
  projections: [TodoProjection, ListProjection, NotificationProjection],
  reactions: [NotifyAssigneeReaction, CloseListReaction, NotifyListReaction]
})
