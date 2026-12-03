import { Html } from "@effect/ui/html"
import { StepDiagramMessageSchema, StepDiagramModelSchema, StepDiagramPropsSchema } from "./step-diagram.schema.ts"

export const StepDiagramDef = Html.component({
  name: "StepDiagram",
  props: StepDiagramPropsSchema,
  model: StepDiagramModelSchema,
  message: StepDiagramMessageSchema
})
