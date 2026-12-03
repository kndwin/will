import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as Tokens from "./tokens.ts"
import { GridBaseRecipe, GridSpanBaseRecipe } from "./grid.component.recipe.ts"

const columns = (count: number) => ({
  root: {
    gridTemplateColumns: Web.GridTemplate({
      value: [Web.Repeat({ count, value: Web.MinMax({ min: Style.Length.Zero, max: Web.Fr({ value: 1 }) }) })]
    })
  }
})

export const GridWebRecipe = Recipe.makeOverride(
  GridBaseRecipe,
  Web.Target
)({
  base: { root: { display: Web.Display.Grid } },
  variants: {
    columns: {
      "1": columns(1),
      "2": columns(2),
      "3": columns(3),
      "4": columns(4),
      "5": columns(5),
      auto: {
        root: {
          gridTemplateColumns: Web.GridTemplate({
            value: [
              Web.Repeat({
                count: "auto-fill",
                value: Web.MinMax({
                  min: Web.Min({ value: [Style.Length.Fill, Tokens.Size.Column] }),
                  max: Web.Fr({ value: 1 })
                })
              })
            ]
          })
        }
      }
    },
    stack: {
      true: {
        root: {
          media: {
            narrow: {
              gridTemplateColumns: Web.GridTemplate({
                value: [Web.MinMax({ min: Style.Length.Zero, max: Web.Fr({ value: 1 }) })]
              })
            }
          }
        }
      }
    }
  }
})

export const GridSpanWebRecipe = Recipe.makeOverride(
  GridSpanBaseRecipe,
  Web.Target
)({
  variants: {
    span: {
      "1": { root: { gridColumn: Web.GridSpan({ value: 1 }) } },
      "2": { root: { gridColumn: Web.GridSpan({ value: 2 }) } },
      "3": { root: { gridColumn: Web.GridSpan({ value: 3 }) } },
      "4": { root: { gridColumn: Web.GridSpan({ value: 4 }) } },
      full: { root: { gridColumn: Web.GridLine({ start: 1, end: -1 }) } }
    }
  }
})
