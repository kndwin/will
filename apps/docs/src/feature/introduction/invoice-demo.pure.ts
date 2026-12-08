import { Match } from "effect"
import {
  invoiceDemoAttempts,
  invoiceDemoCustomers,
  invoiceDemoInvoiceLimit,
  invoiceDemoLogSize,
  invoiceDemoState,
  invoiceDemoTotals
} from "./invoice-demo.constant.ts"
import type {
  CallStackSchema,
  DemoCommandSchema,
  DemoStateSchema,
  GetAdvancedStateInputSchema,
  GetDispatchedStateInputSchema,
  GetScriptedCommandInputSchema,
  GetTickedStateInputSchema,
  InvoiceSchema,
  ReactionSchema
} from "./invoice-demo.schema.ts"

const pushed = (
  state: typeof DemoStateSchema.Type,
  stack: Omit<typeof CallStackSchema.Type, "seq">,
  invoices: ReadonlyArray<typeof InvoiceSchema.Type>
): typeof DemoStateSchema.Type => ({
  ...state,
  invoices,
  stacks: [{ ...stack, seq: state.seq }, ...state.stacks].slice(0, invoiceDemoLogSize),
  seq: state.seq + 1,
  touched: stack.invoiceId,
  rev: state.rev + 1
})

export const getDispatchedState = ({
  state,
  command
}: typeof GetDispatchedStateInputSchema.Type): typeof DemoStateSchema.Type => {
  const count = state.invoices.length
  const issued: typeof InvoiceSchema.Type = {
    id: `inv_${count + 1}`,
    customer: invoiceDemoCustomers[count % invoiceDemoCustomers.length] ?? "Acme",
    total: invoiceDemoTotals[count % invoiceDemoTotals.length] ?? 100,
    status: "open",
    receipt: "none"
  }
  const open = state.invoices.some((invoice) => invoice.id === command.invoiceId && invoice.status === "open")
  return Match.value({ tag: command.tag, open }).pipe(
    Match.when({ tag: "IssueInvoice" }, () =>
      pushed(state, { command: "IssueInvoice", invoiceId: issued.id, rejected: false, reaction: null }, [
        ...state.invoices,
        issued
      ])
    ),
    Match.when({ open: true }, () =>
      pushed(
        state,
        {
          command: "PayInvoice",
          invoiceId: command.invoiceId,
          rejected: false,
          reaction: { status: "pending", attempt: 0 }
        },
        state.invoices.map((invoice) =>
          Match.value(invoice.id === command.invoiceId).pipe(
            Match.when(true, () => ({ ...invoice, status: "paid" as const })),
            Match.orElse(() => invoice)
          )
        )
      )
    ),
    Match.orElse(() =>
      pushed(
        state,
        { command: "PayInvoice", invoiceId: command.invoiceId, rejected: true, reaction: null },
        state.invoices
      )
    )
  )
}

const advanced = (reaction: typeof ReactionSchema.Type, mailer: boolean): typeof ReactionSchema.Type =>
  Match.value({ status: reaction.status, mailer, last: reaction.attempt >= invoiceDemoAttempts }).pipe(
    Match.when({ status: "pending" }, () => ({ status: "running" as const, attempt: 1 })),
    Match.when({ status: "running", mailer: true }, () => ({ ...reaction, status: "done" as const })),
    Match.when({ status: "running", last: true }, () => ({ ...reaction, status: "failed" as const })),
    Match.when({ status: "running" }, () => ({ ...reaction, attempt: reaction.attempt + 1 })),
    Match.orElse(() => reaction)
  )

export const getAdvancedState = ({ state }: typeof GetAdvancedStateInputSchema.Type): typeof DemoStateSchema.Type => {
  const stacks = state.stacks.map((stack) =>
    Match.value(stack.reaction).pipe(
      Match.when(null, () => stack),
      Match.orElse((reaction) => ({ ...stack, reaction: advanced(reaction, state.mailer) }))
    )
  )
  const sent = stacks
    .filter((stack, index) => stack.reaction?.status === "done" && state.stacks[index]?.reaction?.status !== "done")
    .map((stack) => stack.invoiceId)
  const moved = stacks.some((stack, index) => stack.reaction !== state.stacks[index]?.reaction)
  return Match.value(moved).pipe(
    Match.when(false, () => state),
    Match.orElse(() => ({
      ...state,
      stacks,
      invoices: state.invoices.map((invoice) =>
        Match.value(sent.includes(invoice.id)).pipe(
          Match.when(true, () => ({ ...invoice, receipt: "sent" as const })),
          Match.orElse(() => invoice)
        )
      ),
      touched: sent[0] ?? null,
      rev: state.rev + 1
    }))
  )
}

export const getScriptedCommand = ({
  state,
  step
}: typeof GetScriptedCommandInputSchema.Type): typeof DemoCommandSchema.Type => {
  const issue = { tag: "IssueInvoice" as const, invoiceId: "" }
  const pay = (invoice: typeof InvoiceSchema.Type | undefined) =>
    Match.value(invoice).pipe(
      Match.when(undefined, () => issue),
      Match.orElse((found) => ({ tag: "PayInvoice" as const, invoiceId: found.id }))
    )
  const open = state.invoices.find((invoice) => invoice.status === "open")
  const paid = state.invoices.findLast((invoice) => invoice.status === "paid")
  return Match.value(step % 4).pipe(
    Match.when(0, () => issue),
    Match.when(2, () => pay(paid)),
    Match.orElse(() => pay(open))
  )
}

export const getTickedState = ({
  state,
  playing,
  step
}: typeof GetTickedStateInputSchema.Type): typeof DemoStateSchema.Type => {
  const next = getAdvancedState({ state })
  return Match.value({
    scripted: playing && step % 2 === 0,
    full: next.invoices.length >= invoiceDemoInvoiceLimit
  }).pipe(
    Match.when({ scripted: false }, () => next),
    Match.when({ full: true }, () => ({ ...invoiceDemoState, mailer: state.mailer, rev: state.rev + 1 })),
    Match.orElse(() =>
      getDispatchedState({ state: next, command: getScriptedCommand({ state: next, step: step / 2 }) })
    )
  )
}
