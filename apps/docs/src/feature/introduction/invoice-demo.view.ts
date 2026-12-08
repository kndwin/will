import type * as View from "@effect/ui/View"
import { Match } from "effect"
import { Button } from "../../platform/ui/button.ts"
import { CodeBlock } from "../../platform/ui/code-block.ts"
import {
  DemoCard,
  DemoCardBody,
  DemoCardFoot,
  DemoCardHead,
  DemoField,
  DemoFill,
  DemoFrame,
  DemoItem,
  DemoList,
  DemoPane,
  DemoRecord,
  DemoSplit
} from "../../platform/ui/demo.ts"
import { HStack, VStack } from "../../platform/ui/stack.ts"
import { Text } from "../../platform/ui/text.ts"
import {
  Waterfall,
  WaterfallBar,
  WaterfallCell,
  WaterfallGroup,
  WaterfallMark,
  WaterfallRow,
  WaterfallTick,
  WaterfallTrack
} from "../../platform/ui/waterfall.ts"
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

const statusTone = (status: typeof ReactionStatusSchema.Type) =>
  Match.value(status).pipe(
    Match.when("pending", () => "muted" as const),
    Match.when("running", () => "amber" as const),
    Match.when("done", () => "blue" as const),
    Match.orElse(() => "rose" as const)
  )

const fill = (status: typeof ReactionStatusSchema.Type) =>
  Match.value(status).pipe(
    Match.when("running", () => "amber" as const),
    Match.when("failed", () => "rose" as const),
    Match.orElse(() => "blue" as const)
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

type CellTone = "ink" | "kind" | "muted" | "green" | "rose" | "amber" | "blue"

type BarTone = "ink" | "queued" | "green" | "rose" | "amber" | "blue"

export const view = (def: typeof InvoiceDemoDef) =>
  def.view((h, model) => {
    const newest = model.stacks[0]

    const key = (id: string) =>
      Match.value(id === model.touched).pipe(
        Match.when(true, () => `${id}-${model.rev}`),
        Match.orElse(() => id)
      )

    const Label = (text: string) => Text(h.span, { size: "1", tone: "muted", mono: true, caps: true }).children(text)

    const PayButton = (invoice: typeof InvoiceSchema.Type) =>
      Button(h, {
        size: "1",
        tone: Match.value(invoice.status).pipe(
          Match.when("open", () => "primary" as const),
          Match.orElse(() => "neutral" as const)
        ),
        label: `Pay ${invoice.id}`,
        onPress: InvoiceDemoMessageSchema.PressedPay({ invoiceId: invoice.id }),
        children: Match.value(invoice.status).pipe(
          Match.when("open", () => "Pay"),
          Match.orElse(() => "Pay again")
        )
      })

    const BoardRow = (invoice: typeof InvoiceSchema.Type) =>
      DemoItem(h.li)
        .key(key(invoice.id))
        .attr("data-flash", flag(invoice.id === model.touched))
        .children(
          DemoFill(h.div).children(
            Text(h.span, { size: "3" }).children(`${invoice.customer} · $${invoice.total}`),
            Text(h.span, { size: "1", tone: "muted", mono: true }).children(`${invoice.id} · ${statusText(invoice)}`)
          ),
          PayButton(invoice)
        )

    const Board = DemoPane(h.div, { size: "tall", pad: "5", gap: "3", divided: true }).children(
      Label("The app · reads the invoices table"),
      DemoCard(h.div).children(
        DemoCardHead(h.div).children(
          Text(h.span, { size: "5", mono: true }).children("invoices"),
          Text(h.span, { size: "2", tone: "muted" }).children(
            `${model.invoices.filter((invoice) => invoice.status === "open").length} open`
          )
        ),
        DemoCardBody(h.div).children(
          DemoItem(h.button, { add: true })
            .on("click", () => InvoiceDemoMessageSchema.PressedIssue())
            .children("+ New invoice"),
          DemoList(h.ul).children(...model.invoices.map(BoardRow))
        ),
        DemoCardFoot(h.div)
          .attr("role", "status")
          .children(
            Match.value(newest).pipe(
              Match.when({ rejected: true }, (stack) => `InvoiceNotOpenError: ${stack.invoiceId} is already paid`),
              Match.orElse(() => "")
            )
          )
      )
    )

    const from = Math.max(
      model.tick - invoiceDemoWindow,
      Math.min(model.tick, ...model.stacks.map((stack) => stack.at))
    )

    const until = Math.max(model.tick + 1, from + invoiceDemoSpan)

    const place = (time: number) => Math.min(100, Math.max(0, ((time - from) / (until - from)) * 100))

    const Dot = (time: number, tone: BarTone) => WaterfallBar(h, { tone, start: place(time), size: 0 })

    const Bar = (start: number, end: number, tone: BarTone) =>
      WaterfallBar(h, { tone, start: place(start), size: place(end) - place(start) })

    const Span = (queued: number, start: number | null, end: number | null, tone: BarTone) => [
      Bar(queued, start ?? model.tick, "queued"),
      ...Match.value(start).pipe(
        Match.when(null, () => []),
        Match.orElse((time) => [Bar(time, end ?? model.tick, tone)])
      )
    ]

    const Now = () => WaterfallMark(h, { start: place(model.tick) })

    const step = Math.max(1, Math.ceil((until - from) / 4))

    const ticks = Array.from({ length: Math.ceil((until - from) / step) }, (_, index) => index * step)

    const Tick = (time: number) =>
      WaterfallTick(h, { start: place(from + time), label: `${(time * invoiceDemoTickSeconds).toFixed(1)} s` })

    const Header = WaterfallRow(h.div, { head: true }).children(
      WaterfallCell(h.span).children(),
      WaterfallCell(h.span, { tone: "muted", small: true }).children("Name"),
      WaterfallCell(h.span, { tone: "muted", small: true }).children("Status"),
      WaterfallTrack(h.span).children(...ticks.map(Tick), Now())
    )

    const Row = (
      kind: string,
      text: string,
      tone: CellTone,
      note: string,
      noteTone: CellTone,
      marks: ReadonlyArray<View.Input<typeof InvoiceDemoMessageSchema.Type, never>>
    ) =>
      WaterfallRow(h.div).children(
        WaterfallCell(h.span, { tone: "kind" }).children(kind),
        WaterfallCell(h.span, { tone }).children(text),
        WaterfallCell(h.span, { tone: noteTone }).children(note),
        WaterfallTrack(h.span).children(...marks, Now())
      )

    const FollowRows = (
      stack: typeof CallStackSchema.Type,
      reaction: string,
      event: string,
      tone: "green" | "rose"
    ) => [
      Row(
        "rxn",
        reaction,
        "ink",
        followText(stack.follow ?? "pending"),
        statusTone(stack.follow ?? "pending"),
        Span(stack.receiptTo ?? stack.at, stack.followFrom, stack.followTo, fill(stack.follow ?? "pending"))
      ),
      ...Match.value(stack.followTo).pipe(
        Match.when(null, () => []),
        Match.orElse((time) => [Row("evt", event, tone, "→ invoices", "muted", [Dot(time, tone)])])
      )
    ]

    const CallStack = (stack: typeof CallStackSchema.Type) =>
      WaterfallGroup(h.li)
        .key(`stack-${stack.seq}`)
        .attr("data-flash", flag(stack.seq === newest?.seq))
        .children(
          Row("cmd", `${stack.command} ${stack.invoiceId}`, "ink", "", "muted", [Dot(stack.at, "ink")]),
          ...Match.value(stack.rejected).pipe(
            Match.when(true, () => [
              Row("err", "InvoiceNotOpenError", "rose", "nothing written", "muted", [Dot(stack.at, "rose")])
            ]),
            Match.orElse(() => [
              Row("evt", commandEvent(stack), "green", "→ invoices", "muted", [Dot(stack.at, "green")])
            ])
          ),
          ...Match.value(stack.reaction).pipe(
            Match.when(null, () => []),
            Match.orElse((reaction) => [
              Row(
                "rxn",
                "SendReceipt",
                "ink",
                reactionText(reaction),
                statusTone(reaction.status),
                Span(stack.at, stack.receiptFrom, stack.receiptTo, fill(reaction.status))
              ),
              ...Match.value(reaction.outcome).pipe(
                Match.when("sent", () => [
                  Row("evt", "ReceiptSent", "green", "→ invoices", "muted", [
                    Dot(stack.receiptTo ?? stack.at, "green")
                  ]),
                  ...FollowRows(stack, "CloseInvoice", "InvoiceClosed", "green")
                ]),
                Match.when("failed", () => [
                  Row("evt", "ReceiptFailed", "rose", "→ invoices", "muted", [
                    Dot(stack.receiptTo ?? stack.at, "rose")
                  ]),
                  ...FollowRows(stack, "FlagInvoice", "InvoiceFlagged", "rose")
                ]),
                Match.orElse(() => [])
              )
            ])
          )
        )

    const TableRow = (invoice: typeof InvoiceSchema.Type) =>
      DemoRecord(h.li)
        .key(`row-${key(invoice.id)}`)
        .attr("data-flash", flag(invoice.id === model.touched))
        .children(
          DemoField(h.span, { width: "id" }).children(invoice.id),
          DemoField(h.span, { width: "grow" }).children(invoice.customer),
          DemoField(h.span, { width: "total" }).children(String(invoice.total)),
          DemoField(h.span, { width: "status" }).children(invoice.status),
          DemoField(h.span, { width: "receipt" }).children(invoice.receipt)
        )

    const Strip = (
      title: string,
      detail: string,
      divided: boolean,
      body: View.Input<typeof InvoiceDemoMessageSchema.Type, never>
    ) =>
      DemoPane(h.div, { size: "short", pad: "strip", gap: "2", divided }).children(
        HStack(h.div, { gap: "2", align: "baseline", justify: "between" }).children(
          Label(title),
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
          Label("Mailer"),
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
      DemoFrame(h.div).children(
        DemoSplit(h.div, { ratio: "code" }).children(
          DemoPane(h.div, { size: "tall", pad: "3" }).children(
            CodeBlock(h, {
              key: "invoice-demo-code",
              code: invoiceDemoFiles[0]?.code ?? "",
              files: invoiceDemoFiles,
              language: "ts",
              fill: true
            })
          ),
          Board
        ),
        DemoSplit(h.div, { ratio: "strip", band: true }).children(
          Strip(
            "requests",
            "will_commands · will_events · will_reactions, over time",
            false,
            Match.value(model.stacks.length).pipe(
              Match.when(0, () =>
                Text(h.p, { size: "1", tone: "muted", mono: true }).children("Waiting for a command…")
              ),
              Match.orElse(() =>
                Waterfall(h.div).children(Header, DemoList(h.ul).children(...model.stacks.map(CallStack)))
              )
            )
          ),
          Strip(
            "table · invoices",
            "written by projections",
            true,
            DemoList(h.ul, { mono: true, scroll: true }).children(...model.invoices.map(TableRow))
          )
        )
      )
    )
  })
