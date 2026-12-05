import { Command } from "@effect/ui"
import { Match } from "effect"
import { IssueCommand, PayCommand } from "./invoice-board.command.ts"
import type { InvoiceBoardDef } from "./invoice-board.component.ts"
import { InvoiceBoardMessageSchema } from "./invoice-board.schema.ts"

export const update = (def: typeof InvoiceBoardDef) =>
  def.update({
    SyncedInvoices: ($, { status, rows }) => $.evolve({ status, invoices: rows }),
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
    Dispatched: ($) => $.model,
    Failed: ($, { reason }) => $.evolve({ error: reason })
  })
