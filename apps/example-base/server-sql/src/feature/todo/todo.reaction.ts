import { Schedule } from "effect"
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
  durable: { retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }
})

export const CloseListReaction = Reaction.make("CloseList", {
  on: TodoCompletedEvent,
  events: [ListCompletedEvent]
})

export const NotifyListReaction = Reaction.make("NotifyList", {
  on: ListCompletedEvent,
  events: [NotificationSentEvent, NotificationFailedEvent],
  durable: { retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) }
})
