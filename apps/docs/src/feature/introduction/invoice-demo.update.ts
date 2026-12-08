import { Match } from "effect"
import type { InvoiceDemoDef } from "./invoice-demo.component.ts"
import { getDispatchedState, getTickedState } from "./invoice-demo.pure.ts"

export const update = (def: typeof InvoiceDemoDef) =>
  def.update({
    PressedIssue: ($) =>
      $.evolve({
        ...getDispatchedState({ state: $.model, command: { tag: "IssueInvoice", invoiceId: "" } }),
        playing: false
      }),
    PressedPay: ($, { invoiceId }) =>
      $.evolve({
        ...getDispatchedState({ state: $.model, command: { tag: "PayInvoice", invoiceId } }),
        playing: false
      }),
    PressedMailer: ($, { mailer }) => $.evolve({ mailer, playing: false }),
    PressedPlay: ($) => $.evolve({ playing: !$.model.playing }),
    Ticked: ($) =>
      $.evolve({
        ...getTickedState({ state: $.model, playing: $.model.playing, step: $.model.step }),
        step: Match.value($.model.playing).pipe(
          Match.when(true, () => $.model.step + 1),
          Match.orElse(() => $.model.step)
        )
      })
  })
