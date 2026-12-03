import { Match } from "effect"
import { Button } from "../../platform/ui/button.ts"
import { Input } from "../../platform/ui/input.ts"
import { Layout, LayoutContent, LayoutHeader } from "../../platform/ui/layout.ts"
import { Section } from "../../platform/ui/section.ts"
import { Separator } from "../../platform/ui/separator.ts"
import { HStack, VStack } from "../../platform/ui/stack.ts"
import { Text } from "../../platform/ui/text.ts"
import type { InvoiceBoardDef } from "./invoice-board.component.ts"
import { getStackTexts } from "./invoice-board.pure.ts"
import { type InvoiceBoardModelSchema, InvoiceBoardMessageSchema as Msg } from "./invoice-board.schema.ts"

const getStatusLabel = (model: typeof InvoiceBoardModelSchema.Type) =>
  Match.value(model.status).pipe(
    Match.when("loading", () => "Syncing…"),
    Match.when("cached", () => "Offline · saved on this device"),
    Match.when("error", () => "Offline, retrying"),
    Match.when("ready", () => `Live · ${model.invoices.filter((invoice) => invoice.status === "open").length} open`),
    Match.exhaustive
  )

const getReceiptLabel = (invoice: (typeof InvoiceBoardModelSchema.Type)["invoices"][number]) =>
  Match.value(invoice).pipe(
    Match.when({ status: "open" }, () => "Open"),
    Match.when({ receipt: "none" }, () => "Paid · sending receipt…"),
    Match.orElse(() => "Paid · receipt sent")
  )

export const view = (def: typeof InvoiceBoardDef) =>
  def.view((h, model) =>
    Layout(h.div).children(
      LayoutHeader(h.header).children(
        HStack(h.div, { justify: "between", align: "center", gap: "2" }).children(
          Text(h.h1, { size: "5", weight: "semibold" }).children("Invoices"),
          Text(h.span, { size: "1", tone: "muted" }).children(getStatusLabel(model))
        )
      ),
      LayoutContent(h.main).children(
        VStack(h.div, { gap: "4" }).children(
          HStack(h.form, { gap: "2", align: "end", wrap: true })
            .on("submit", () => Msg.PressedIssue())
            .children(
              Input(h, {
                label: "Customer",
                placeholder: "Customer",
                value: model.customer,
                onUpdate: ({ value }) => Msg.ChangedCustomer({ value })
              }),
              Input(h, {
                label: "Total",
                placeholder: "Total",
                value: model.total,
                onUpdate: ({ value }) => Msg.ChangedTotal({ value })
              }),
              Button(h, { tone: "primary", onPress: Msg.PressedIssue(), children: "Issue invoice" })
            ),
          Match.value(model.error).pipe(
            Match.when("", () => null),
            Match.orElse((error) => Text(h.p, { size: "1", tone: "danger" }).attr("role", "alert").children(error))
          ),
          Separator(h),
          Match.value(model.invoices.length).pipe(
            Match.when(0, () => Text(h.p, { size: "2", tone: "muted" }).children("No invoices yet.")),
            Match.orElse(() =>
              VStack(h.div, { gap: "2" })
                .attr("role", "list")
                .attr("aria-label", "Invoices")
                .children(
                  ...model.invoices.map((invoice) =>
                    HStack(h.div, { gap: "2", align: "center", justify: "between" })
                      .key(invoice.id)
                      .attr("role", "listitem")
                      .children(
                        VStack(h.div, { gap: "1" }).children(
                          Text(h.span, { size: "2", weight: "medium" }).children(
                            `${invoice.customer} · ${invoice.total}`
                          ),
                          Text(h.span, { size: "1", tone: "muted" }).children(
                            `${invoice.id} · ${getReceiptLabel(invoice)}`
                          )
                        ),
                        Match.value(invoice.status).pipe(
                          Match.when("open", () =>
                            Button(h, { size: "1", onPress: Msg.PressedPay({ id: invoice.id }), children: "Pay" })
                          ),
                          Match.orElse(() => null)
                        )
                      )
                  )
                )
            )
          ),
          Separator(h),
          Text(h.h2, { size: "3", weight: "semibold" }).children("Call stacks"),
          Text(h.p, { size: "1", tone: "muted" }).children(
            "Each command the server ran, with the events it wrote and the reactions they set off, streamed from the log."
          ),
          ...getStackTexts({ log: model.log, limit: 6 }).map((stack) =>
            Section(h.div, { surface: "card", pad: "3" })
              .key(stack.id)
              .children(
                Text(h.pre, { size: "1", mono: true })
                  .attr("style", "margin: 0; overflow-x: auto;")
                  .children(stack.text)
              )
          )
        )
      )
    )
  )
