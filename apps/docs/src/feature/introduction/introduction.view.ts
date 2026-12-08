import type { Html } from "@effect/ui/html"
import type * as View from "@effect/ui/View"
import { Logo } from "../../platform/logo/logo.view.ts"
import { ButtonLink } from "../../platform/ui/button.ts"
import { HStack, VStack } from "../../platform/ui/stack.ts"
import { Text } from "../../platform/ui/text.ts"
import { introductionPoints } from "./introduction.constant.ts"

export const IntroductionPage = <Msg>(
  h: Html.H<Msg>,
  links: { readonly getStarted: string; readonly callStacks: string },
  demo: View.Input<Msg, never>
) =>
  VStack(h.article, { gap: "8" }).children(
    VStack(h.header, { gap: "4", align: "center" })
      .attr("style", "padding: 48px 0 8px; text-align: center;")
      .children(
        Logo(h, 72),
        Text(h.h1, { size: "6", weight: "semibold" })
          .attr("style", "font-size: 3rem; line-height: 1;")
          .children("will"),
        Text(h.p, { size: "5", weight: "medium" }).children("Commands, events and reactions for Effect."),
        Text(h.p, { size: "3", tone: "muted" })
          .attr("style", "max-width: 38rem; line-height: 1.65;")
          .children(
            "Event sourcing that stays strongly consistent. A module writes commands and events instead of a repository and a service, and every event traces back to the command that began it."
          ),
        HStack(h.div, { gap: "2", justify: "center", wrap: true }).children(
          ButtonLink(h.a.attr("href", links.getStarted), { tone: "primary" }).children("Get started"),
          ButtonLink(h.a.attr("href", links.callStacks), { tone: "neutral" }).children("Why it suits agents")
        )
      ),
    demo,
    h.div.class("will-demo-points").children(
      ...introductionPoints.map((point) =>
        VStack(h.div, { gap: "2" })
          .key(point.title)
          .children(
            Text(h.h2, { size: "3", weight: "semibold" }).children(point.title),
            Text(h.p, { size: "2", tone: "muted" }).attr("style", "line-height: 1.6;").children(point.text)
          )
      )
    )
  )
