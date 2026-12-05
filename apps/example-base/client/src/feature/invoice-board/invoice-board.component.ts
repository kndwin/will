import { Command } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { LoadCommand } from "./invoice-board.command.ts"
import { InvoiceBoardMessageSchema, InvoiceBoardModelSchema } from "./invoice-board.schema.ts"
import { subscriptions } from "./invoice-board.subscription.ts"
import { update } from "./invoice-board.update.ts"
import { view } from "./invoice-board.view.ts"

export const InvoiceBoardDef = Html.component({
  name: "InvoiceBoard",
  model: InvoiceBoardModelSchema,
  message: InvoiceBoardMessageSchema
})

export const InvoiceBoard = InvoiceBoardDef.make({
  init: ($) =>
    $.set({
      loaded: false,
      invoices: [],
      log: { commands: [], events: [], reactions: [] },
      customer: "",
      total: "",
      error: ""
    }).run(
      LoadCommand.make({}).pipe(
        Command.match({
          onSuccess: (result) => InvoiceBoardMessageSchema.Loaded(result),
          onFailure: () => InvoiceBoardMessageSchema.Failed({ reason: "The server didn't answer." })
        })
      )
    ),
  update: update(InvoiceBoardDef),
  view: view(InvoiceBoardDef),
  subscriptions: subscriptions(InvoiceBoardDef)
})
