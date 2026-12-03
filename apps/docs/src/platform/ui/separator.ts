import type * as Recipe from "@weft/design-system/Recipe"
import { getRecipeClasses } from "@weft/engine-html-css/Classes"
import { Separator as KitSeparator } from "@effect/ui-kit/Separator"
import type { Html } from "@effect/ui/html"
import { Match } from "effect"
import { SeparatorBaseRecipe } from "./separator.component.recipe.ts"

export type SeparatorProps = Recipe.Props<typeof SeparatorBaseRecipe>

export const Separator = <Msg>(h: Html.H<Msg>, options: SeparatorProps & { readonly decorative?: boolean } = {}) =>
  KitSeparator(h, {
    element: h.div.attr(
      "role",
      Match.value(options.decorative).pipe(
        Match.when(true, () => "none"),
        Match.orElse(() => undefined)
      )
    ),
    props: { orientation: options.orientation ?? "horizontal" }
  }).class(getRecipeClasses({ recipe: SeparatorBaseRecipe, props: options }).root)
