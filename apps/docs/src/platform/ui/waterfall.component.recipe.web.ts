import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import * as Tokens from "./tokens.ts"
import {
  WaterfallBarBaseRecipe,
  WaterfallBaseRecipe,
  WaterfallCellBaseRecipe,
  WaterfallGroupBaseRecipe,
  WaterfallMarkBaseRecipe,
  WaterfallRowBaseRecipe,
  WaterfallTickBaseRecipe,
  WaterfallTrackBaseRecipe
} from "./waterfall.component.recipe.ts"

const start = Web.Var({ name: "waterfall-start", fallback: Style.Length.Percent({ value: 0 }) })

const size = Web.Var({ name: "waterfall-size", fallback: Style.Length.Percent({ value: 0 }) })

const slide = Web.TransitionProperty({ value: ["left", "width"] })

export const WaterfallWebRecipe = Recipe.makeOverride(
  WaterfallBaseRecipe,
  Web.Target
)({ base: { root: { overflowY: Style.Overflow.Auto, boxSizing: Web.BoxSizing.BorderBox } } })

export const WaterfallRowWebRecipe = Recipe.makeOverride(
  WaterfallRowBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      display: Web.Display.Grid,
      gridTemplateColumns: Web.GridTemplate({
        value: [
          Style.Length.Px({ value: 22 }),
          Web.MinMax({ min: Style.Length.Zero, max: Style.Length.Px({ value: 148 }) }),
          Web.MinMax({ min: Style.Length.Zero, max: Style.Length.Px({ value: 118 }) }),
          Web.MinMax({ min: Style.Length.Px({ value: 60 }), max: Web.Fr({ value: 1 }) })
        ]
      })
    }
  },
  variants: {
    head: {
      true: {
        root: {
          borderBottomWidth: Tokens.Stroke.Border,
          borderBottomStyle: Style.BorderStyle.Solid,
          borderBottomColor: Tokens.Gray({ value: 5 })
        }
      }
    }
  }
})

export const WaterfallGroupWebRecipe = Recipe.makeOverride(
  WaterfallGroupBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      listStyle: Web.ListStyle.None,
      borderTopWidth: Tokens.Stroke.Border,
      borderTopStyle: Style.BorderStyle.Solid,
      borderTopColor: Tokens.Gray({ value: 5 })
    }
  }
})

export const WaterfallCellWebRecipe = Recipe.makeOverride(WaterfallCellBaseRecipe, Web.Target)({})

export const WaterfallTrackWebRecipe = Recipe.makeOverride(WaterfallTrackBaseRecipe, Web.Target)({})

export const WaterfallBarWebRecipe = Recipe.makeOverride(
  WaterfallBarBaseRecipe,
  Web.Target
)({ base: { root: { left: start, width: size, transitionProperty: slide } } })

export const WaterfallMarkWebRecipe = Recipe.makeOverride(
  WaterfallMarkBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      left: start,
      transitionProperty: slide,
      borderLeftWidth: Tokens.Stroke.Border,
      borderLeftStyle: Style.BorderStyle.Dashed,
      borderLeftColor: Tokens.Rose({ value: 9 })
    }
  }
})

export const WaterfallTickWebRecipe = Recipe.makeOverride(
  WaterfallTickBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      left: start,
      transitionProperty: slide,
      borderLeftWidth: Tokens.Stroke.Border,
      borderLeftStyle: Style.BorderStyle.Solid,
      borderLeftColor: Tokens.Gray({ value: 5 })
    }
  }
})
