import type * as Recipe from "@weft/design-system/Recipe"
import { getRecipeClasses } from "@weft/engine-html-css/Classes"
import type { Html } from "@effect/ui/html"
import type { Child } from "@effect/ui/View"
import { Match } from "effect"
import { StepDiagramWebRecipe } from "./step-diagram.component.recipe.web.ts"
import { StepDiagramDef } from "./step-diagram.define.ts"
import type { StepDiagramOptions } from "./step-diagram.schema.ts"
import { update } from "./step-diagram.update.ts"
import { view } from "./step-diagram.view.ts"

export type StepDiagramProps = Recipe.Props<typeof StepDiagramWebRecipe>

const StepDiagramImpl = StepDiagramDef.make({ init: () => ({ step: 0 }), update, view })

export const StepDiagram = <Msg>(h: Html.H<Msg>, options: StepDiagramOptions & StepDiagramProps): Child<Msg> =>
  StepDiagramImpl(h, {
    ...Match.value(options.key).pipe(
      Match.when(undefined, () => ({})),
      Match.orElse((key) => ({ key }))
    ),
    props: {
      title: options.title,
      idle: options.idle,
      width: options.width,
      height: options.height,
      nodes: options.nodes,
      edges: options.edges,
      steps: options.steps,
      extraClass: options.class,
      classes: getRecipeClasses({ recipe: StepDiagramWebRecipe, props: options })
    }
  }) as Child<Msg>
