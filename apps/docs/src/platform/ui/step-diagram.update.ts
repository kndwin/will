import { getClampedStep } from "./step-diagram.pure.ts"
import { StepDiagramDef } from "./step-diagram.define.ts"

export const update = StepDiagramDef.update({
  PressedStep: ($, { step }) => $.evolve({ step: getClampedStep({ step, count: $.props.steps.length }) }),
  PressedNext: ($) => $.evolve({ step: getClampedStep({ step: $.model.step + 1, count: $.props.steps.length }) }),
  PressedPrevious: ($) => $.evolve({ step: getClampedStep({ step: $.model.step - 1, count: $.props.steps.length }) })
})
