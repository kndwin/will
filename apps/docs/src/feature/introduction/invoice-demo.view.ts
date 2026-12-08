import type * as View from "@effect/ui/View"
import { Match } from "effect"
import { Button } from "../../platform/ui/button.ts"
import { CodeBlock } from "../../platform/ui/code-block.ts"
import { HStack, VStack } from "../../platform/ui/stack.ts"
import { Text } from "../../platform/ui/text.ts"
import * as Tokens from "../../platform/ui/tokens.ts"
import type { InvoiceDemoDef } from "./invoice-demo.component.ts"
import {
  invoiceDemoAttempts,
  invoiceDemoFiles,
  invoiceDemoSpan,
  invoiceDemoTickSeconds,
  invoiceDemoWindow
} from "./invoice-demo.constant.ts"
import type {
  CallStackSchema,
  InvoiceSchema,
  MailerSchema,
  ReactionSchema,
  ReactionStatusSchema
} from "./invoice-demo.schema.ts"
import { InvoiceDemoMessageSchema } from "./invoice-demo.schema.ts"

const flag = (on: boolean) =>
  Match.value(on).pipe(
    Match.when(true, () => ""),
    Match.orElse(() => undefined)
  )

const line = Tokens.Gray({ value: 5 })

const muted = Tokens.Gray({ value: 10 })

const list = "list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column;"

const plain = "all: unset; cursor: pointer; box-sizing: border-box;"

const mono = "font-family: var(--font-mono); font-size: 12px;"

const label = `font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.04em; text-transform: uppercase; color: ${muted};`

const statusText = (invoice: typeof InvoiceSchema.Type) =>
  Match.value(invoice).pipe(
    Match.when({ status: "open" }, () => "Open"),
    Match.when({ status: "closed" }, () => "Closed · receipt sent"),
    Match.when({ status: "flagged" }, () => "Flagged · receipt bounced"),
    Match.when({ receipt: "sent" }, () => "Paid · receipt sent"),
    Match.when({ receipt: "failed" }, () => "Paid · receipt bounced"),
    Match.orElse(() => "Paid")
  )

const followText = (status: typeof ReactionStatusSchema.Type) =>
  Match.value(status).pipe(
    Match.when("done", () => "done"),
    Match.when("running", () => "running"),
    Match.orElse(() => "pending")
  )

const statusColor = (status: typeof ReactionStatusSchema.Type) =>
  Match.value(status).pipe(
    Match.when("pending", () => muted),
    Match.when("running", () => Tokens.Amber({ value: 11 })),
    Match.when("done", () => Tokens.Blue({ value: 11 })),
    Match.orElse(() => Tokens.Rose({ value: 11 }))
  )

const mailers: ReadonlyArray<typeof MailerSchema.Type> = ["delivers", "bounces", "down"]

const reactionText = (reaction: typeof ReactionSchema.Type) =>
  Match.value(reaction.status).pipe(
    Match.when("pending", () => "pending"),
    Match.when("running", () => `running · try ${reaction.attempt}`),
    Match.when("done", () => "done"),
    Match.orElse(() => `failed · ${invoiceDemoAttempts} tries`)
  )

const commandEvent = (stack: typeof CallStackSchema.Type) =>
  Match.value(stack.command).pipe(
    Match.when("IssueInvoice", () => "InvoiceIssued"),
    Match.orElse(() => "InvoicePaid")
  )

export const view = (def: typeof InvoiceDemoDef) =>
  def.view((h, model) => {
    const newest = model.stacks[0]

    const key = (id: string) =>
      Match.value(id === model.touched).pipe(
        Match.when(true, () => `${id}-${model.rev}`),
        Match.orElse(() => id)
      )

    const PayButton = (invoice: typeof InvoiceSchema.Type) =>
      h.button
        .attr(
          "style",
          `${plain} padding: 3px 10px; border-radius: 999px; font-size: 12px; white-space: nowrap; ${Match.value(
            invoice.status
          ).pipe(
            Match.when("open", () => `background: ${Tokens.Gray({ value: 12 })}; color: ${Tokens.Gray({ value: 1 })};`),
            Match.orElse(() => `border: 1px solid ${line}; color: ${muted};`)
          )}`
        )
        .attr("aria-label", `Pay ${invoice.id}`)
        .on("click", () => InvoiceDemoMessageSchema.PressedPay({ invoiceId: invoice.id }))
        .children(
          Match.value(invoice.status).pipe(
            Match.when("open", () => "Pay"),
            Match.orElse(() => "Pay again")
          )
        )

    const BoardRow = (invoice: typeof InvoiceSchema.Type) =>
      HStack(h.li, { gap: "3", align: "center" })
        .key(key(invoice.id))
        .attr("data-flash", flag(invoice.id === model.touched))
        .attr("style", "padding: 9px 10px; border-radius: 8px;")
        .children(
          VStack(h.div, { gap: "0" })
            .attr("style", "flex: 1; min-width: 0;")
            .children(
              Text(h.span, { size: "3" }).children(`${invoice.customer} · $${invoice.total}`),
              Text(h.span, { size: "1", tone: "muted", mono: true }).children(`${invoice.id} · ${statusText(invoice)}`)
            ),
          PayButton(invoice)
        )

    const Board = VStack(h.div, { gap: "3" })
      .class("will-demo-board will-demo-pane")
      .attr("style", "padding: 20px; min-width: 0; box-sizing: border-box;")
      .children(
        h.span.attr("style", label).children("The app · reads the invoices table"),
        VStack(h.div, { gap: "0" })
          .attr(
            "style",
            `border-radius: 14px; background: ${Tokens.Gray({ value: 2 })}; border: 1px solid ${line}; overflow: hidden; flex: 1; min-height: 0;`
          )
          .children(
            HStack(h.div, { justify: "between", align: "baseline" })
              .attr("style", `padding: 18px 20px 14px; border-bottom: 1px solid ${line};`)
              .children(
                Text(h.span, { size: "5", mono: true }).children("invoices"),
                Text(h.span, { size: "2", tone: "muted" }).children(
                  `${model.invoices.filter((invoice) => invoice.status === "open").length} open`
                )
              ),
            VStack(h.div, { gap: "1" })
              .attr("style", "padding: 12px; flex: 1; min-height: 0; overflow-y: auto;")
              .children(
                h.button
                  .attr(
                    "style",
                    `${plain} display: flex; align-items: center; gap: 12px; padding: 9px 10px; border-radius: 8px; background: ${Tokens.Gray(
                      { value: 3 }
                    )}; color: ${Tokens.Gray({ value: 9 })}; font-size: 15px;`
                  )
                  .on("click", () => InvoiceDemoMessageSchema.PressedIssue())
                  .children("+ New invoice"),
                h.ul.attr("style", list).children(...model.invoices.map(BoardRow))
              ),
            h.div
              .attr(
                "style",
                `padding: 10px 20px; min-height: 18px; border-top: 1px solid ${line}; ${mono} color: ${Tokens.Rose({
                  value: 11
                })};`
              )
              .attr("role", "status")
              .children(
                Match.value(newest).pipe(
                  Match.when({ rejected: true }, (stack) => `InvoiceNotOpenError: ${stack.invoiceId} is already paid`),
                  Match.orElse(() => "")
                )
              )
          )
      )

    const green = Tokens.Green({ value: 11 })

    const rose = Tokens.Rose({ value: 11 })

    const ink = Tokens.Gray({ value: 12 })

    const from = Math.max(
      model.tick - invoiceDemoWindow,
      Math.min(model.tick, ...model.stacks.map((stack) => stack.at))
    )

    const until = Math.max(model.tick + 1, from + invoiceDemoSpan)

    const place = (time: number) => Math.min(100, Math.max(0, ((time - from) / (until - from)) * 100))

    const Dot = (time: number, color: string) =>
      h.span
        .class("will-demo-bar")
        .attr("style", `left: ${place(time)}%; width: 4px; background: ${color};`)
        .children()

    const Bar = (start: number, end: number, color: string) =>
      h.span
        .class("will-demo-bar")
        .attr("style", `left: ${place(start)}%; width: max(4px, ${place(end) - place(start)}%); background: ${color};`)
        .children()

    const Span = (queued: number, start: number | null, end: number | null, color: string) => [
      Bar(queued, start ?? model.tick, Tokens.Gray({ value: 6 })),
      ...Match.value(start).pipe(
        Match.when(null, () => []),
        Match.orElse((time) => [Bar(time, end ?? model.tick, color)])
      )
    ]

    const Now = () =>
      h.span
        .class("will-demo-now")
        .attr("style", `left: ${place(model.tick)}%; border-left: 1px dashed ${Tokens.Rose({ value: 9 })};`)
        .children()

    const step = Math.max(1, Math.ceil((until - from) / 4))

    const ticks = Array.from({ length: Math.ceil((until - from) / step) }, (_, index) => index * step)

    const Tick = (time: number) =>
      h.span
        .class("will-demo-tick")
        .attr("style", `left: ${place(from + time)}%; border-left: 1px solid ${line}; color: ${muted};`)
        .children(`${(time * invoiceDemoTickSeconds).toFixed(1)} s`)

    const head = `color: ${muted}; font-size: 11px;`

    const Header = h.div
      .class("will-demo-row")
      .attr("style", `border-bottom: 1px solid ${line};`)
      .children(
        h.span.children(),
        h.span.attr("style", head).children("Name"),
        h.span.attr("style", head).children("Status"),
        h.span.class("will-demo-track").children(...ticks.map(Tick), Now())
      )

    const Row = (
      kind: string,
      text: string,
      color: string,
      note: string,
      noteColor: string,
      marks: ReadonlyArray<View.Input<typeof InvoiceDemoMessageSchema.Type, never>>
    ) =>
      h.div
        .class("will-demo-row")
        .children(
          h.span.attr("style", `color: ${Tokens.Gray({ value: 9 })};`).children(kind),
          h.span
            .attr("style", `color: ${color}; min-width: 0; overflow: hidden; text-overflow: ellipsis;`)
            .children(text),
          h.span
            .attr("style", `color: ${noteColor}; min-width: 0; overflow: hidden; text-overflow: ellipsis;`)
            .children(note),
          h.span.class("will-demo-track").children(...marks, Now())
        )

    const fill = (status: typeof ReactionStatusSchema.Type) =>
      Match.value(status).pipe(
        Match.when("running", () => Tokens.Amber({ value: 9 })),
        Match.when("failed", () => Tokens.Rose({ value: 9 })),
        Match.orElse(() => Tokens.Blue({ value: 9 }))
      )

    const FollowRows = (
      stack: typeof CallStackSchema.Type,
      reaction: string,
      event: string,
      color: string,
      dot: string
    ) => [
      Row(
        "rxn",
        reaction,
        ink,
        followText(stack.follow ?? "pending"),
        statusColor(stack.follow ?? "pending"),
        Span(stack.receiptTo ?? stack.at, stack.followFrom, stack.followTo, fill(stack.follow ?? "pending"))
      ),
      ...Match.value(stack.followTo).pipe(
        Match.when(null, () => []),
        Match.orElse((time) => [Row("evt", event, color, "→ invoices", muted, [Dot(time, dot)])])
      )
    ]

    const CallStack = (stack: typeof CallStackSchema.Type) =>
      VStack(h.li, { gap: "0" })
        .key(`stack-${stack.seq}`)
        .attr("data-flash", flag(stack.seq === newest?.seq))
        .attr("style", `border-top: 1px solid ${line};`)
        .children(
          Row("cmd", `${stack.command} ${stack.invoiceId}`, ink, "", muted, [Dot(stack.at, ink)]),
          ...Match.value(stack.rejected).pipe(
            Match.when(true, () => [
              Row("err", "InvoiceNotOpenError", rose, "nothing written", muted, [
                Dot(stack.at, Tokens.Rose({ value: 9 }))
              ])
            ]),
            Match.orElse(() => [
              Row("evt", commandEvent(stack), green, "→ invoices", muted, [Dot(stack.at, Tokens.Green({ value: 9 }))])
            ])
          ),
          ...Match.value(stack.reaction).pipe(
            Match.when(null, () => []),
            Match.orElse((reaction) => [
              Row(
                "rxn",
                "SendReceipt",
                ink,
                reactionText(reaction),
                statusColor(reaction.status),
                Span(stack.at, stack.receiptFrom, stack.receiptTo, fill(reaction.status))
              ),
              ...Match.value(reaction.outcome).pipe(
                Match.when("sent", () => [
                  Row("evt", "ReceiptSent", green, "→ invoices", muted, [
                    Dot(stack.receiptTo ?? stack.at, Tokens.Green({ value: 9 }))
                  ]),
                  ...FollowRows(stack, "CloseInvoice", "InvoiceClosed", green, Tokens.Green({ value: 9 }))
                ]),
                Match.when("failed", () => [
                  Row("evt", "ReceiptFailed", rose, "→ invoices", muted, [
                    Dot(stack.receiptTo ?? stack.at, Tokens.Rose({ value: 9 }))
                  ]),
                  ...FollowRows(stack, "FlagInvoice", "InvoiceFlagged", rose, Tokens.Rose({ value: 9 }))
                ]),
                Match.orElse(() => [])
              )
            ])
          )
        )

    const TableRow = (invoice: typeof InvoiceSchema.Type) =>
      HStack(h.li, { gap: "3", align: "center" })
        .key(`row-${key(invoice.id)}`)
        .attr("data-flash", flag(invoice.id === model.touched))
        .attr("style", "padding: 3px 6px; border-radius: 4px; white-space: nowrap;")
        .children(
          h.span.attr("style", `color: ${Tokens.Gray({ value: 9 })}; width: 6ch;`).children(invoice.id),
          h.span
            .attr("style", "flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis;")
            .children(invoice.customer),
          h.span.attr("style", "width: 5ch; text-align: right;").children(String(invoice.total)),
          h.span.attr("style", "width: 7ch;").children(invoice.status),
          h.span.attr("style", "width: 6ch;").children(invoice.receipt)
        )

    const Strip = (title: string, detail: string, body: View.Input<typeof InvoiceDemoMessageSchema.Type, never>) =>
      VStack(h.div, { gap: "2" })
        .attr("style", "padding: 14px 20px; min-width: 0; height: 380px; box-sizing: border-box;")
        .children(
          HStack(h.div, { gap: "2", align: "baseline", justify: "between" }).children(
            h.span.attr("style", label).children(title),
            Text(h.span, { size: "1", tone: "muted", mono: true }).children(detail)
          ),
          body
        )

    return VStack(h.section, { gap: "4" }).children(
      HStack(h.div, { justify: "between", align: "center", gap: "3", wrap: true }).children(
        Text(h.p, { size: "2", tone: "muted" }).children(
          "Pay an invoice, pay it twice, or make the mailer bounce or go down, and watch what follows."
        ),
        HStack(h.div, { gap: "2", align: "center" }).children(
          h.span.attr("style", label).children("Mailer"),
          ...mailers.map((mailer) =>
            Button(h, {
              size: "1",
              tone: "neutral",
              pressed: model.mailer === mailer,
              onPress: InvoiceDemoMessageSchema.PressedMailer({ mailer }),
              children: mailer
            })
          ),
          Button(h, {
            size: "1",
            tone: "neutral",
            onPress: InvoiceDemoMessageSchema.PressedPlay(),
            children: Match.value(model.playing).pipe(
              Match.when(true, () => "Pause"),
              Match.orElse(() => "Play")
            )
          })
        )
      ),
      h.div
        .class("will-demo")
        .attr(
          "style",
          `border: 1px solid ${line}; border-radius: 14px; overflow: hidden; background: ${Tokens.Gray({ value: 1 })};`
        )
        .children(
          h.div.class("will-demo-top").children(
            h.div
              .class("will-demo-pane")
              .attr("style", "min-width: 0; padding: 12px; box-sizing: border-box;")
              .children(
                CodeBlock(h, {
                  key: "invoice-demo-code",
                  code: invoiceDemoFiles[0]?.code ?? "",
                  files: invoiceDemoFiles,
                  language: "ts",
                  class: "will-demo-code"
                })
              ),
            Board
          ),
          h.div
            .class("will-demo-strip")
            .attr("style", `border-top: 1px solid ${line}; background: ${Tokens.Gray({ value: 2 })};`)
            .children(
              Strip(
                "requests",
                "will_commands · will_events · will_reactions, over time",
                Match.value(model.stacks.length).pipe(
                  Match.when(0, () =>
                    Text(h.p, { size: "1", tone: "muted", mono: true }).children("Waiting for a command…")
                  ),
                  Match.orElse(() =>
                    h.div
                      .attr(
                        "style",
                        `${mono} flex: 1; min-height: 0; overflow-y: auto; border: 1px solid ${line}; background: ${Tokens.Gray({ value: 1 })};`
                      )
                      .children(Header, h.ul.attr("style", list).children(...model.stacks.map(CallStack)))
                  )
                )
              ),
              Strip(
                "table · invoices",
                "written by projections",
                h.ul
                  .attr("style", `${list} ${mono} flex: 1; min-height: 0; overflow-y: auto;`)
                  .children(...model.invoices.map(TableRow))
              )
            )
        )
    )
  })
