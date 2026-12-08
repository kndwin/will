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
  MailerSchema,
  ReactionSchema
} from "./invoice-demo.schema.ts"

const pushed = (
  state: typeof DemoStateSchema.Type,
  stack: Pick<typeof CallStackSchema.Type, "command" | "invoiceId" | "rejected" | "reaction">,
  invoices: ReadonlyArray<typeof InvoiceSchema.Type>
): typeof DemoStateSchema.Type => ({
  ...state,
  invoices,
  stacks: [
    {
      ...stack,
      seq: state.seq,
      follow: null,
      at: state.tick,
      receiptFrom: null,
      receiptTo: null,
      followFrom: null,
      followTo: null
    },
    ...state.stacks
  ].slice(0, invoiceDemoLogSize),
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
          reaction: { status: "pending", attempt: 0, outcome: null }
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

const advancedReceipt = (
  reaction: typeof ReactionSchema.Type,
  mailer: typeof MailerSchema.Type
): typeof ReactionSchema.Type =>
  Match.value({ status: reaction.status, mailer, last: reaction.attempt >= invoiceDemoAttempts }).pipe(
    Match.when({ status: "pending" }, () => ({ ...reaction, status: "running" as const, attempt: 1 })),
    Match.when({ status: "running", mailer: "delivers" }, () => ({
      ...reaction,
      status: "done" as const,
      outcome: "sent" as const
    })),
    Match.when({ status: "running", mailer: "bounces" }, () => ({
      ...reaction,
      status: "done" as const,
      outcome: "failed" as const
    })),
    Match.when({ status: "running", last: true }, () => ({ ...reaction, status: "failed" as const })),
    Match.when({ status: "running" }, () => ({ ...reaction, attempt: reaction.attempt + 1 })),
    Match.orElse(() => reaction)
  )

const advancedFollow = (stack: typeof CallStackSchema.Type) =>
  Match.value({ follow: stack.follow, answered: stack.reaction?.status === "done" }).pipe(
    Match.when({ follow: null, answered: true }, () => "pending" as const),
    Match.when({ follow: "pending" }, () => "running" as const),
    Match.when({ follow: "running" }, () => "done" as const),
    Match.orElse(() => stack.follow)
  )

const stamped = (was: boolean, is: boolean, time: number | null, now: number) =>
  Match.value(!was && is).pipe(
    Match.when(true, () => now),
    Match.orElse(() => time)
  )

const advancedStack = (
  stack: typeof CallStackSchema.Type,
  mailer: typeof MailerSchema.Type,
  now: number
): typeof CallStackSchema.Type =>
  Match.value(stack.reaction).pipe(
    Match.when(null, () => stack),
    Match.orElse((reaction) => {
      const receipt = advancedReceipt(reaction, mailer)
      const follow = advancedFollow(stack)
      return {
        ...stack,
        reaction: receipt,
        follow,
        receiptFrom: stamped(reaction.status !== "pending", receipt.status !== "pending", stack.receiptFrom, now),
        receiptTo: stamped(reaction.status !== "running", receipt.status !== "running", stack.receiptTo, now),
        followFrom: stamped(stack.follow === "running", follow === "running", stack.followFrom, now),
        followTo: stamped(stack.follow === "done", follow === "done", stack.followTo, now)
      }
    })
  )

const projected = (
  invoice: typeof InvoiceSchema.Type,
  before: typeof CallStackSchema.Type | undefined,
  after: typeof CallStackSchema.Type | undefined
): typeof InvoiceSchema.Type =>
  Match.value({
    outcome: after?.reaction?.outcome ?? null,
    answered: before?.reaction?.status !== "done" && after?.reaction?.status === "done",
    followed: before?.follow !== "done" && after?.follow === "done"
  }).pipe(
    Match.when({ answered: true, outcome: "sent" }, () => ({ ...invoice, receipt: "sent" as const })),
    Match.when({ answered: true, outcome: "failed" }, () => ({ ...invoice, receipt: "failed" as const })),
    Match.when({ followed: true, outcome: "sent" }, () => ({ ...invoice, status: "closed" as const })),
    Match.when({ followed: true, outcome: "failed" }, () => ({ ...invoice, status: "flagged" as const })),
    Match.orElse(() => invoice)
  )

export const getAdvancedState = ({ state }: typeof GetAdvancedStateInputSchema.Type): typeof DemoStateSchema.Type => {
  const stacks = state.stacks.map((stack) => advancedStack(stack, state.mailer, state.tick + 1))
  const moved = stacks.some(
    (stack, index) => stack.reaction !== state.stacks[index]?.reaction || stack.follow !== state.stacks[index]?.follow
  )
  const invoices = state.invoices.map((invoice) => {
    const index = stacks.findIndex((stack) => stack.invoiceId === invoice.id && stack.reaction !== null)
    return projected(invoice, state.stacks[index], stacks[index])
  })
  const touched = invoices.find((invoice, index) => invoice !== state.invoices[index])
  return Match.value(moved).pipe(
    Match.when(false, () => state),
    Match.orElse(() => ({
      ...state,
      stacks,
      invoices,
      touched: touched?.id ?? null,
      rev: state.rev + 1,
      tick: state.tick + 1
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
  const paid = state.invoices.findLast((invoice) => invoice.status !== "open")
  return Match.value(step % 4).pipe(
    Match.when(0, () => issue),
    Match.when(2, () => pay(paid)),
    Match.orElse(() => pay(open))
  )
}

const scriptedMailer = (step: number) =>
  Match.value(Math.floor(step / 4) % 2).pipe(
    Match.when(0, () => "delivers" as const),
    Match.orElse(() => "bounces" as const)
  )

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
    Match.when({ full: true }, () => ({ ...invoiceDemoState, rev: state.rev + 1, tick: next.tick })),
    Match.orElse(() => ({
      ...getDispatchedState({ state: next, command: getScriptedCommand({ state: next, step: step / 2 }) }),
      mailer: scriptedMailer(step / 2)
    }))
  )
}
