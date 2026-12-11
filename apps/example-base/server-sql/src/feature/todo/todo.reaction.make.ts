import * as Reaction from "@will/core/reaction"
import {
  ListCompletedEvent,
  NotificationFailedEvent,
  NotificationSentEvent,
  TodoAddedEvent,
  TodoCompletedEvent
} from "./todo.event.make.ts"

export class NotifyAssigneeReaction extends Reaction.Service<NotifyAssigneeReaction>()("NotifyAssignee", {
  on: TodoAddedEvent,
  events: [NotificationSentEvent, NotificationFailedEvent]
}) {}

export class CloseListReaction extends Reaction.Service<CloseListReaction>()("CloseList", {
  on: TodoCompletedEvent,
  events: [ListCompletedEvent]
}) {}

export class NotifyListReaction extends Reaction.Service<NotifyListReaction>()("NotifyList", {
  on: ListCompletedEvent,
  events: [NotificationSentEvent, NotificationFailedEvent]
}) {}
