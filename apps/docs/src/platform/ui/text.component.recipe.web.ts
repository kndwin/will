import * as Recipe from "@weft/design-system/Recipe"
import * as Web from "@weft/engine-html-css/Web"
import { TextBaseRecipe } from "./text.component.recipe.ts"

export const TextWebRecipe = Recipe.makeOverride(
  TextBaseRecipe,
  Web.Target
)({ variants: { wrap: { true: { root: { overflowWrap: Web.OverflowWrap.Anywhere } } } } })
