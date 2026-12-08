import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as Tokens from "./tokens.ts"
import { SectionBaseRecipe } from "./section.component.recipe.ts"

export const SectionWebRecipe = Recipe.makeOverride(
  SectionBaseRecipe,
  Web.Target
)({
  base: { root: { boxSizing: Web.BoxSizing.BorderBox } },
  variants: {
    surface: {
      muted: { root: { borderRadius: Tokens.Radius.Control } },
      card: { root: { borderRadius: Tokens.Radius.Container } }
    },
    divided: {
      true: {
        root: {
          borderBottomWidth: Tokens.Stroke.Border,
          borderBottomStyle: Style.BorderStyle.Solid,
          borderBottomColor: Tokens.Gray({ value: 6 })
        }
      }
    }
  }
})
