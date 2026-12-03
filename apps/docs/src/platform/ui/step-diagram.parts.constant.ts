import * as Kit from "@weft/design-system/Kit"

const StepDiagramDescriptor = Kit.make({
  name: "StepDiagram",
  parts: {
    root: { states: {} },
    header: { states: {} },
    title: { states: {} },
    counter: { states: {} },
    canvas: { states: {} },
    edges: { states: {} },
    node: { states: { active: "[data-active]", muted: "[data-muted]" } },
    nodeLabel: { states: {} },
    nodeCaption: { states: {} },
    track: { states: {} },
    segment: { states: { done: "[data-done]" } },
    footer: { states: {} },
    caption: { states: {} },
    controls: { states: {} }
  },
  vars: {},
  pseudo: ["hover", "focusVisible"]
})

export interface StepDiagramParts extends Kit.Type<typeof StepDiagramDescriptor> {}
export const StepDiagramParts: StepDiagramParts = StepDiagramDescriptor
