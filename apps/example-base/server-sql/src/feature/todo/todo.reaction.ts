import * as Reaction from "@will/core/reaction"
import {
  ListCompletedEvent,
  NotificationFailedEvent,
  NotificationSentEvent,
  TodoAddedEvent,
  TodoCompletedEvent
} from "./todo.event.ts"

export const NotifyAssigneeReaction = Reaction.make("NotifyAssignee", {
  on: TodoAddedEvent,
  events: [NotificationSentEvent, NotificationFailedEvent],
  durable: true
})

export const CloseListReaction = Reaction.make("CloseList", {
  on: TodoCompletedEvent,
  events: [ListCompletedEvent]
})

export const NotifyListReaction = Reaction.make("NotifyList", {
  on: ListCompletedEvent,
  events: [NotificationSentEvent, NotificationFailedEvent],
  durable: true
})
