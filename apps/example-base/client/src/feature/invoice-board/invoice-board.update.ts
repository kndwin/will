import { Command } from "@effect/ui"
import { IssueCommand, LoadCommand, PayCommand } from "./invoice-board.command.ts"
import type { InvoiceBoardDef } from "./invoice-board.component.ts"
import { type InvoiceBoardLoadedSchema, InvoiceBoardMessageSchema, type LoadFailed } from "./invoice-board.schema.ts"

const loaded = Command.match({
  onSuccess: (result: typeof InvoiceBoardLoadedSchema.Type) => InvoiceBoardMessageSchema.Loaded(result),
  onFailure: (error: LoadFailed) => InvoiceBoardMessageSchema.Failed({ reason: error.reason })
})

export const update = (def: typeof InvoiceBoardDef) =>
  def.update({
    Ticked: ($) => $.run(LoadCommand.make({}).pipe(loaded)),
    Loaded: ($, { invoices, log }) => $.evolve({ loaded: true, invoices, log }),
    ChangedCustomer: ($, { value }) => $.evolve({ customer: value }),
    ChangedTotal: ($, { value }) => $.evolve({ total: value }),
    PressedIssue: ($) =>
      $.evolve({ customer: "", total: "", error: "" }).run(
        IssueCommand.make({ customer: $.model.customer, total: Number($.model.total) || 0 }).pipe(
          Command.match({
            onSuccess: () => InvoiceBoardMessageSchema.Dispatched(),
            onFailure: (error) => InvoiceBoardMessageSchema.Failed({ reason: error.reason })
          })
        )
      ),
    PressedPay: ($, { id }) =>
      $.evolve({ error: "" }).run(
        PayCommand.make({ id }).pipe(
          Command.match({
            onSuccess: () => InvoiceBoardMessageSchema.Dispatched(),
            onFailure: (error) => InvoiceBoardMessageSchema.Failed({ reason: `${error.invoiceId} is not open.` })
          })
        )
      ),
    Dispatched: ($) => $.run(LoadCommand.make({}).pipe(loaded)),
    Failed: ($, { reason }) => $.evolve({ error: reason })
  })
