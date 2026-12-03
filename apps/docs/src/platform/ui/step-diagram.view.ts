import { Button as KitButton } from "@effect/ui-kit/Button"
import { Match } from "effect"
import { Button } from "./button.ts"
import * as Tokens from "./tokens.ts"
import { getEdgeKey, getEdgePath } from "./step-diagram.pure.ts"
import { StepDiagramDef } from "./step-diagram.define.ts"
import { type StepDiagramNode, StepDiagramMessageSchema } from "./step-diagram.schema.ts"

const flag = (on: boolean) =>
  Match.value(on).pipe(
    Match.when(true, () => ""),
    Match.orElse(() => undefined)
  )

const percent = (value: number, total: number) => `${Math.round((value / total) * 10000) / 100}%`

export const view = StepDiagramDef.view((h, { step }) => {
  const { classes, nodes, edges, steps, width, height } = h.props
  const current = steps[step - 1]
  const activeNodes = current?.nodes ?? []
  const activeEdges = current?.edges ?? []
  const byId = new Map(nodes.map((node) => [node.id, node] as const))
  const Node = (node: StepDiagramNode) =>
    h.div
      .class(classes.node)
      .attr("data-active", flag(activeNodes.includes(node.id)))
      .attr("data-muted", flag(node.muted === true))
      .attr("style", `left:${percent(node.x, width)};top:${percent(node.y, height)}`)
      .children(
        h.span.class(classes.nodeLabel).children(node.label),
        ...Match.value(node.caption).pipe(
          Match.when(undefined, () => []),
          Match.orElse((caption) => [h.span.class(classes.nodeCaption).children(caption)])
        )
      )
  const Edge = (edge: (typeof edges)[number]) => {
    const from = byId.get(edge.from)
    const to = byId.get(edge.to)
    if (from === undefined || to === undefined) return []
    const path = getEdgePath({ from, to, shape: edge.shape ?? "straight" })
    const active = activeEdges.includes(getEdgeKey(edge))
    const stroke = Match.value(active).pipe(
      Match.when(true, () => Tokens.Accent({ value: 9 })),
      Match.orElse(() => Tokens.Gray({ value: 7 }))
    )
    const dash = Match.value(edge.dashed === true).pipe(
      Match.when(true, () => ";stroke-dasharray:4 4"),
      Match.orElse(() => "")
    )
    return [
      h.path.attr("d", path).attr(
        "style",
        `fill:none;stroke:${stroke};stroke-width:${Match.value(active).pipe(
          Match.when(true, () => "2.5"),
          Match.orElse(() => "1.5")
        )};vector-effect:non-scaling-stroke${dash}`
      )
    ]
  }
  return h.figure
    .class(classes.root, h.props.extraClass)
    .attr("style", "margin:0")
    .children(
      h.div
        .class(classes.header)
        .children(
          h.figcaption.class(classes.title).children(h.props.title),
          h.span.class(classes.counter).attr("aria-live", "polite").children(`${step}/${steps.length}`)
        ),
      h.div
        .class(classes.canvas)
        .attr("style", `aspect-ratio:${width} / ${height}`)
        .children(
          h.svg
            .class(classes.edges)
            .attr("viewBox", `0 0 ${width} ${height}`)
            .attr("preserveAspectRatio", "none")
            .attr("aria-hidden", "true")
            .children(...edges.flatMap(Edge)),
          ...nodes.map(Node)
        ),
      h.div
        .class(classes.track)
        .attr("role", "group")
        .attr("aria-label", "Steps")
        .children(
          ...steps.map((_, index) =>
            KitButton(h, {
              element: h.button.class(classes.segment),
              onPress: StepDiagramMessageSchema.PressedStep({ step: index + 1 }),
              props: { type: "button" }
            })
              .attr("aria-label", `Step ${index + 1}`)
              .attr(
                "aria-current",
                Match.value(index + 1 === step).pipe(
                  Match.when(true, () => "step"),
                  Match.orElse(() => undefined)
                )
              )
              .attr("data-done", flag(index < step))
          )
        ),
      h.div.class(classes.footer).children(
        h.p
          .class(classes.caption)
          .attr("aria-live", "polite")
          .children(current?.caption ?? h.props.idle),
        h.div.class(classes.controls).children(
          Button(h, {
            tone: "ghost",
            size: "1",
            disabled: step === 0,
            onPress: StepDiagramMessageSchema.PressedPrevious(),
            label: "Previous step",
            children: "←"
          }),
          Button(h, {
            tone: "ghost",
            size: "1",
            disabled: step === steps.length,
            onPress: StepDiagramMessageSchema.PressedNext(),
            label: "Next step",
            children: "→"
          })
        )
      )
    )
})
