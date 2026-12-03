import { IssueCommand, PayCommand } from "./invoice-board.command.ts"
import type { InvoiceBoardDef } from "./invoice-board.component.ts"

export const update = (def: typeof InvoiceBoardDef) =>
  def.update({
    SyncedInvoices: ($, { status, rows }) => $.evolve({ status, invoices: rows }),
    SyncedCommands: ($, { rows }) => $.evolve({ log: { ...$.model.log, commands: rows } }),
    SyncedEvents: ($, { rows }) => $.evolve({ log: { ...$.model.log, events: rows } }),
    SyncedReactions: ($, { rows }) => $.evolve({ log: { ...$.model.log, reactions: rows } }),
    ChangedCustomer: ($, { value }) => $.evolve({ customer: value }),
    ChangedTotal: ($, { value }) => $.evolve({ total: value }),
    PressedIssue: ($) =>
      $.evolve({ customer: "", total: "", error: "" }).run(
        IssueCommand.make({ customer: $.model.customer, total: Number($.model.total) || 0 })
      ),
    PressedPay: ($, { id }) => $.evolve({ error: "" }).run(PayCommand.make({ id })),
    Dispatched: ($) => $.model,
    Failed: ($, { reason }) => $.evolve({ error: reason })
  })
