import { UiSchema } from "@effect/ui"
import { Schema } from "effect"

export const EdgeShapeSchema = Schema.Literals(["straight", "elbow", "arc"])
export type EdgeShape = typeof EdgeShapeSchema.Type

export const StepDiagramNodeSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  caption: Schema.optionalKey(Schema.String),
  x: Schema.Number,
  y: Schema.Number,
  muted: Schema.optionalKey(Schema.Boolean)
})
export type StepDiagramNode = typeof StepDiagramNodeSchema.Type

export const StepDiagramEdgeSchema = Schema.Struct({
  from: Schema.String,
  to: Schema.String,
  shape: Schema.optionalKey(EdgeShapeSchema),
  dashed: Schema.optionalKey(Schema.Boolean)
})
export type StepDiagramEdge = typeof StepDiagramEdgeSchema.Type

export const StepDiagramStepSchema = Schema.Struct({
  caption: Schema.String,
  nodes: Schema.Array(Schema.String),
  edges: Schema.Array(Schema.String)
})
export type StepDiagramStep = typeof StepDiagramStepSchema.Type

export const StepDiagramOptionsSchema = Schema.Struct({
  title: Schema.String,
  idle: Schema.String,
  width: Schema.Number,
  height: Schema.Number,
  nodes: Schema.Array(StepDiagramNodeSchema),
  edges: Schema.Array(StepDiagramEdgeSchema),
  steps: Schema.Array(StepDiagramStepSchema),
  key: Schema.optional(Schema.String),
  class: Schema.optional(Schema.String)
})
export type StepDiagramOptions = typeof StepDiagramOptionsSchema.Type

export const StepDiagramClassesSchema = Schema.Struct({
  root: Schema.String,
  header: Schema.String,
  title: Schema.String,
  counter: Schema.String,
  canvas: Schema.String,
  edges: Schema.String,
  node: Schema.String,
  nodeLabel: Schema.String,
  nodeCaption: Schema.String,
  track: Schema.String,
  segment: Schema.String,
  footer: Schema.String,
  caption: Schema.String,
  controls: Schema.String
})

export const StepDiagramPropsSchema = Schema.Struct({
  title: Schema.String,
  idle: Schema.String,
  width: Schema.Number,
  height: Schema.Number,
  nodes: Schema.Array(StepDiagramNodeSchema),
  edges: Schema.Array(StepDiagramEdgeSchema),
  steps: Schema.Array(StepDiagramStepSchema),
  extraClass: Schema.optional(Schema.String),
  classes: StepDiagramClassesSchema
})

export const StepDiagramModelSchema = Schema.Struct({ step: Schema.Number })

export const StepDiagramMessageSchema = UiSchema.TaggedEnum({
  PressedStep: { step: Schema.Number },
  PressedNext: {},
  PressedPrevious: {}
})
export type StepDiagramMessage = typeof StepDiagramMessageSchema.Type

export const PointSchema = Schema.Struct({ x: Schema.Number, y: Schema.Number })

export const GetEdgePathInputSchema = Schema.Struct({
  from: PointSchema,
  to: PointSchema,
  shape: EdgeShapeSchema
})
export type GetEdgePathInput = typeof GetEdgePathInputSchema.Type

export const GetEdgeKeyInputSchema = Schema.Struct({ from: Schema.String, to: Schema.String })
export type GetEdgeKeyInput = typeof GetEdgeKeyInputSchema.Type

export const ClampStepInputSchema = Schema.Struct({ step: Schema.Number, count: Schema.Number })
export type ClampStepInput = typeof ClampStepInputSchema.Type
