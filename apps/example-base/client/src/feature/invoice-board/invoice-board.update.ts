import { Command } from "@effect/ui"
import { Match } from "effect"
import { IssueCommand, LoadCommand, PayCommand } from "./invoice-board.command.ts"
import type { InvoiceBoardDef } from "./invoice-board.component.ts"
import {
  type InvoiceBoardLoadedSchema,
  InvoiceBoardMessageSchema,
  type LoadFailedError
} from "./invoice-board.schema.ts"

const loaded = Command.match({
  onSuccess: (result: typeof InvoiceBoardLoadedSchema.Type) => InvoiceBoardMessageSchema.Loaded(result),
  onFailure: (_error: LoadFailedError) => InvoiceBoardMessageSchema.Failed({ reason: "The server didn't answer." })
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
            onFailure: (error) =>
              InvoiceBoardMessageSchema.Failed({
                reason: Match.valueTags(error, {
                  InvoiceCustomerMissingError: () => "An invoice needs a customer.",
                  InvoiceTotalInvalidError: () => "An invoice's total must be more than zero.",
                  InvoiceAlreadyExistsError: ({ invoiceId }) => `${invoiceId} already exists.`
                })
              })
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
