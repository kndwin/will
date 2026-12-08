import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import {
  ContentCellBaseRecipe,
  ContentColumnBaseRecipe,
  ContentEntryBaseRecipe,
  ContentScrollBaseRecipe,
  ContentTableBaseRecipe,
  HeroBaseRecipe
} from "./content.component.recipe.ts"
import * as Tokens from "./tokens.ts"

export const ContentColumnWebRecipe = Recipe.makeOverride(ContentColumnBaseRecipe, Web.Target)({})

export const ContentScrollWebRecipe = Recipe.makeOverride(
  ContentScrollBaseRecipe,
  Web.Target
)({ base: { root: { overflowX: Style.Overflow.Auto, borderRadius: Tokens.Radius.Container } } })

export const ContentTableWebRecipe = Recipe.makeOverride(
  ContentTableBaseRecipe,
  Web.Target
)({ base: { root: { borderCollapse: Web.BorderCollapse.Collapse } } })

export const ContentCellWebRecipe = Recipe.makeOverride(
  ContentCellBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      verticalAlign: Web.VerticalAlign.Top,
      borderBottomWidth: Tokens.Stroke.Border,
      borderBottomStyle: Style.BorderStyle.Solid,
      borderBottomColor: Tokens.Gray({ value: 5 })
    }
  }
})

export const ContentEntryWebRecipe = Recipe.makeOverride(
  ContentEntryBaseRecipe,
  Web.Target
)({
  variants: {
    divided: {
      true: {
        root: {
          borderTopWidth: Tokens.Stroke.Border,
          borderTopStyle: Style.BorderStyle.Solid,
          borderTopColor: Tokens.Gray({ value: 5 })
        }
      }
    }
  }
})

export const HeroWebRecipe = Recipe.makeOverride(HeroBaseRecipe, Web.Target)({})
