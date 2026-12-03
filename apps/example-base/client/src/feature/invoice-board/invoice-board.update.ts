import { IssueCommand, LoadCommand, PayCommand } from "./invoice-board.command.ts"
import type { InvoiceBoardDef } from "./invoice-board.component.ts"

export const update = (def: typeof InvoiceBoardDef) =>
  def.update({
    Ticked: ($) => $.run(LoadCommand.make({})),
    Loaded: ($, { invoices, log }) => $.evolve({ loaded: true, invoices, log }),
    ChangedCustomer: ($, { value }) => $.evolve({ customer: value }),
    ChangedTotal: ($, { value }) => $.evolve({ total: value }),
    PressedIssue: ($) =>
      $.evolve({ customer: "", total: "", error: "" }).run(
        IssueCommand.make({ customer: $.model.customer, total: Number($.model.total) || 0 })
      ),
    PressedPay: ($, { id }) => $.evolve({ error: "" }).run(PayCommand.make({ id })),
    Dispatched: ($) => $.run(LoadCommand.make({})),
    Failed: ($, { reason }) => $.evolve({ error: reason })
  })
