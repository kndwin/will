import { AppApi } from "@will/example-base-shared/app-http-api"
import * as CommandsApi from "@will/example-base-shared/commands-api"
import * as QueriesApi from "@will/example-base-shared/queries-api"
import { Will } from "@will/core/will"
import { Layer } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { WorkflowEngine } from "effect/workflow"
import { IssueInvoiceCommand, PayInvoiceCommand } from "@will/example-base-shared/invoice-command"
import { SendReceiptReaction } from "@will/example-base-shared/invoice-reaction"
import { SendReceiptReactionHandler } from "@will/example-base-shared/invoice-reaction-handler"
import {
  IssueInvoiceCommandHandler,
  PayInvoiceCommandHandler
} from "../../feature/invoice/invoice.command.layer.live.ts"
import {
  InvoiceIssuedEventHandler,
  InvoicePaidEventHandler,
  ReceiptFailedEventHandler,
  ReceiptSentEventHandler
} from "../../feature/invoice/invoice.event.layer.live.ts"
import { InvoicesQuery } from "../../feature/invoice/invoice.query.ts"
import { TodoNotifier } from "../../feature/todo/todo-notifier.service.ts"
import { AddTodoCommandHandler, CompleteTodoCommandHandler } from "../../feature/todo/todo.command.layer.live.ts"
import {
  CloseListReactionHandler,
  NotifyAssigneeReactionHandler,
  NotifyListReactionHandler
} from "../../feature/todo/todo.reaction.layer.live.ts"
import { AddTodoCommand, CompleteTodoCommand } from "../../feature/todo/todo.command.make.ts"
import {
  ListCompletedEventHandler,
  NotificationFailedEventHandler,
  NotificationSentEventHandler,
  TodoAddedEventHandler,
  TodoCompletedEventHandler
} from "../../feature/todo/todo.event.layer.live.ts"
import { CloseListReaction, NotifyAssigneeReaction, NotifyListReaction } from "../../feature/todo/todo.reaction.make.ts"

export const makeWill = (options: { readonly unreachable: ReadonlyArray<string> } = { unreachable: [] }) =>
  Will.layer({
    commands: [IssueInvoiceCommand, PayInvoiceCommand, AddTodoCommand, CompleteTodoCommand],
    reactions: [SendReceiptReaction, NotifyAssigneeReaction, CloseListReaction, NotifyListReaction]
  }).pipe(
    Layer.provide([
      IssueInvoiceCommandHandler,
      PayInvoiceCommandHandler,
      SendReceiptReactionHandler,
      AddTodoCommandHandler,
      CompleteTodoCommandHandler,
      NotifyAssigneeReactionHandler,
      CloseListReactionHandler,
      NotifyListReactionHandler,
      InvoiceIssuedEventHandler,
      InvoicePaidEventHandler,
      ReceiptSentEventHandler,
      ReceiptFailedEventHandler,
      TodoAddedEventHandler,
      TodoCompletedEventHandler,
      ListCompletedEventHandler,
      NotificationSentEventHandler,
      NotificationFailedEventHandler
    ]),
    Layer.provide(TodoNotifier.layer(options)),
    Layer.provide(WorkflowEngine.layerMemory)
  )

export const make = () =>
  HttpApiBuilder.layer(AppApi).pipe(
    Layer.provide([CommandsApi.make(), QueriesApi.make({ invoices: InvoicesQuery })]),
    Layer.provide(makeWill())
  )
