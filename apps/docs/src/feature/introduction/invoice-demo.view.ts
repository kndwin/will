import type * as View from "@effect/ui/View"
import { Match } from "effect"
import { Button } from "../../platform/ui/button.ts"
import { CodeBlock } from "../../platform/ui/code-block.ts"
import { HStack, VStack } from "../../platform/ui/stack.ts"
import { Text } from "../../platform/ui/text.ts"
import * as Tokens from "../../platform/ui/tokens.ts"
import type { InvoiceDemoDef } from "./invoice-demo.component.ts"
import { invoiceDemoAttempts, invoiceDemoFiles } from "./invoice-demo.constant.ts"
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
    Match.when("running", () => `running · attempt ${reaction.attempt}`),
    Match.when("done", () => "done"),
    Match.orElse(() => `failed after ${invoiceDemoAttempts} attempts`)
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

    const StackLine = (indent: number, text: string, color: string, note: string, noteColor: string) =>
      HStack(h.div, { gap: "3", align: "baseline" })
        .attr("style", "white-space: pre;")
        .children(
          h.span.attr("style", `color: ${color}; flex: 1; min-width: 0;`).children(
            `${Match.value(indent).pipe(
              Match.when(0, () => ""),
              Match.orElse(() => `${"   ".repeat(indent - 1)}└─ `)
            )}${text}`
          ),
          h.span.attr("style", `color: ${noteColor};`).children(note)
        )

    const green = Tokens.Green({ value: 11 })

    const rose = Tokens.Rose({ value: 11 })

    const ink = Tokens.Gray({ value: 12 })

    const CallStack = (stack: typeof CallStackSchema.Type) =>
      VStack(h.li, { gap: "0" })
        .key(`stack-${stack.seq}`)
        .attr("data-flash", flag(stack.seq === newest?.seq))
        .attr("style", "padding: 5px 6px; border-radius: 4px; line-height: 1.55;")
        .children(
          StackLine(0, `${stack.command} ${stack.invoiceId}`, Tokens.Gray({ value: 12 }), "command", muted),
          ...Match.value(stack.rejected).pipe(
            Match.when(true, () => [
              StackLine(1, "InvoiceNotOpenError", Tokens.Rose({ value: 11 }), "nothing written", muted)
            ]),
            Match.orElse(() => [StackLine(1, commandEvent(stack), green, "event → invoices", muted)])
          ),
          ...Match.value(stack.reaction).pipe(
            Match.when(null, () => []),
            Match.orElse((reaction) => [
              StackLine(
                2,
                "SendReceipt",
                Tokens.Gray({ value: 12 }),
                reactionText(reaction),
                statusColor(reaction.status)
              ),
              ...Match.value(reaction.outcome).pipe(
                Match.when("sent", () => [
                  StackLine(3, "ReceiptSent", green, "event → invoices", muted),
                  StackLine(
                    4,
                    "CloseInvoice",
                    ink,
                    followText(stack.follow ?? "pending"),
                    statusColor(stack.follow ?? "pending")
                  ),
                  ...Match.value(stack.follow).pipe(
                    Match.when("done", () => [StackLine(5, "InvoiceClosed", green, "event → invoices", muted)]),
                    Match.orElse(() => [])
                  )
                ]),
                Match.when("failed", () => [
                  StackLine(3, "ReceiptFailed", rose, "event → invoices", muted),
                  StackLine(
                    4,
                    "FlagInvoice",
                    ink,
                    followText(stack.follow ?? "pending"),
                    statusColor(stack.follow ?? "pending")
                  ),
                  ...Match.value(stack.follow).pipe(
                    Match.when("done", () => [StackLine(5, "InvoiceFlagged", rose, "event → invoices", muted)]),
                    Match.orElse(() => [])
                  )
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
                "call stacks",
                "will_commands · will_events · will_reactions",
                Match.value(model.stacks.length).pipe(
                  Match.when(0, () =>
                    Text(h.p, { size: "1", tone: "muted", mono: true }).children("Waiting for a command…")
                  ),
                  Match.orElse(() =>
                    h.ul
                      .attr("style", `${list} ${mono} gap: 4px; flex: 1; min-height: 0; overflow-y: auto;`)
                      .children(...model.stacks.map(CallStack))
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
