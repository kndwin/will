import type { Html } from "@effect/ui/html"
import type * as View from "@effect/ui/View"
import { ContentBlock } from "../../platform/content/content.view.ts"
import { commandStacks, eventStacks } from "../../platform/example/example.constant.ts"
import { Logo } from "../../platform/logo/logo.view.ts"
import { ButtonLink } from "../../platform/ui/button.ts"
import { Hero } from "../../platform/ui/content.ts"
import { Grid } from "../../platform/ui/grid.ts"
import { HStack, VStack } from "../../platform/ui/stack.ts"
import { Text } from "../../platform/ui/text.ts"
import { introductionPoints, planText, planTitle, planUrl } from "./introduction.constant.ts"

export const IntroductionPage = <Msg>(
  h: Html.H<Msg>,
  links: { readonly getStarted: string; readonly callStacks: string },
  demo: View.Input<Msg, never>
) =>
  VStack(h.article, { gap: "8" }).children(
    Hero(h.header).children(
      Logo(h, 72),
      Text(h.h1, { size: "6", weight: "semibold", display: true }).children("will"),
      Text(h.p, { size: "5", weight: "medium" }).children("Commands, events and reactions for Effect."),
      Text(h.p, { size: "3", tone: "muted", relaxed: true, measure: "narrow" }).children(
        "Event sourcing that stays strongly consistent. A module writes commands and events instead of a repository and a service, and every event traces back to the command that began it."
      ),
      HStack(h.div, { gap: "2", justify: "center", wrap: true }).children(
        ButtonLink(h.a.attr("href", links.getStarted), { tone: "primary" }).children("Get started"),
        ButtonLink(h.a.attr("href", links.callStacks), { tone: "neutral" }).children("Why it suits agents")
      )
    ),
    demo,
    VStack(h.section, { gap: "4" }).children(
      VStack(h.div, { gap: "2" }).children(
        Text(h.h2, { size: "5", weight: "semibold" }).children("The call stack is declared"),
        Text(h.p, { size: "3", tone: "muted", relaxed: true, measure: "wide" }).children(
          "What the demo records is what the code declares. Before anything runs, Will can say what a command causes, and what follows from any event."
        )
      ),
      Grid(h.div, { columns: "2", gap: "6", stack: true }).children(
        VStack(h.div, { gap: "2" }).children(
          Text(h.span, { size: "1", tone: "muted", mono: true }).children("FROM A COMMAND"),
          ContentBlock(h, "introduction-command-stacks", commandStacks)
        ),
        VStack(h.div, { gap: "2" }).children(
          Text(h.span, { size: "1", tone: "muted", mono: true }).children("FROM AN EVENT"),
          ContentBlock(h, "introduction-event-stacks", eventStacks)
        )
      )
    ),
    Grid(h.div, { columns: "3", gap: "8", stack: true }).children(
      ...introductionPoints.map((point) =>
        VStack(h.div, { gap: "2" })
          .key(point.title)
          .children(
            Text(h.h2, { size: "3", weight: "semibold" }).children(point.title),
            Text(h.p, { size: "2", tone: "muted", relaxed: true }).children(point.text)
          )
      )
    ),
    VStack(h.section, { gap: "2", align: "start" }).children(
      Text(h.h2, { size: "5", weight: "semibold" }).children(planTitle),
      Text(h.p, { size: "3", tone: "muted", relaxed: true }).children(planText),
      ButtonLink(h.a.attr("href", planUrl), { tone: "neutral" }).children("See Plan")
    )
  )
