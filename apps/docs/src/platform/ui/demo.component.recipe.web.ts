import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import {
  DemoCardBaseRecipe,
  DemoCardBodyBaseRecipe,
  DemoCardFootBaseRecipe,
  DemoCardHeadBaseRecipe,
  DemoFieldBaseRecipe,
  DemoFillBaseRecipe,
  DemoFrameBaseRecipe,
  DemoItemBaseRecipe,
  DemoListBaseRecipe,
  DemoPaneBaseRecipe,
  DemoRecordBaseRecipe,
  DemoSplitBaseRecipe
} from "./demo.component.recipe.ts"
import * as Tokens from "./tokens.ts"

const line = Tokens.Gray({ value: 5 })

const track = (value: number) => Web.MinMax({ min: Style.Length.Zero, max: Web.Fr({ value }) })

const single = { gridTemplateColumns: Web.GridTemplate({ value: [track(1)] }) }

const top = {
  borderTopWidth: Tokens.Stroke.Border,
  borderTopStyle: Style.BorderStyle.Solid,
  borderTopColor: line
}

export const DemoFrameWebRecipe = Recipe.makeOverride(
  DemoFrameBaseRecipe,
  Web.Target
)({ base: { root: { borderRadius: Style.Length.Px({ value: 14 }) } } })

export const DemoSplitWebRecipe = Recipe.makeOverride(
  DemoSplitBaseRecipe,
  Web.Target
)({
  base: { root: { display: Web.Display.Grid } },
  variants: {
    ratio: {
      code: {
        root: { gridTemplateColumns: Web.GridTemplate({ value: [track(1.35), track(1)] }), media: { narrow: single } }
      },
      strip: {
        root: { gridTemplateColumns: Web.GridTemplate({ value: [track(1.9), track(1)] }), media: { narrow: single } }
      }
    },
    band: { true: { root: top } }
  }
})

export const DemoPaneWebRecipe = Recipe.makeOverride(
  DemoPaneBaseRecipe,
  Web.Target
)({
  base: { root: { boxSizing: Web.BoxSizing.BorderBox } },
  variants: {
    divided: {
      true: {
        root: {
          borderLeftWidth: Tokens.Stroke.Border,
          borderLeftStyle: Style.BorderStyle.Solid,
          borderLeftColor: line,
          media: { narrow: { borderLeftWidth: Style.Length.Zero, ...top } }
        }
      }
    }
  }
})

export const DemoCardWebRecipe = Recipe.makeOverride(
  DemoCardBaseRecipe,
  Web.Target
)({ base: { root: { borderRadius: Style.Length.Px({ value: 14 }) } } })

export const DemoCardHeadWebRecipe = Recipe.makeOverride(
  DemoCardHeadBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      borderBottomWidth: Tokens.Stroke.Border,
      borderBottomStyle: Style.BorderStyle.Solid,
      borderBottomColor: line
    }
  }
})

export const DemoCardBodyWebRecipe = Recipe.makeOverride(
  DemoCardBodyBaseRecipe,
  Web.Target
)({ base: { root: { overflowY: Style.Overflow.Auto } } })

export const DemoCardFootWebRecipe = Recipe.makeOverride(
  DemoCardFootBaseRecipe,
  Web.Target
)({ base: { root: top } })

export const DemoItemWebRecipe = Recipe.makeOverride(
  DemoItemBaseRecipe,
  Web.Target
)({
  base: { root: { borderRadius: Style.Length.Px({ value: 8 }), listStyle: Web.ListStyle.None } },
  variants: { add: { true: { root: { cursor: Web.Cursor.Pointer, boxSizing: Web.BoxSizing.BorderBox } } } }
})

export const DemoFillWebRecipe = Recipe.makeOverride(DemoFillBaseRecipe, Web.Target)({})

export const DemoListWebRecipe = Recipe.makeOverride(
  DemoListBaseRecipe,
  Web.Target
)({
  base: { root: { listStyle: Web.ListStyle.None } },
  variants: { scroll: { true: { root: { overflowY: Style.Overflow.Auto } } } }
})

export const DemoRecordWebRecipe = Recipe.makeOverride(
  DemoRecordBaseRecipe,
  Web.Target
)({ base: { root: { borderRadius: Style.Length.Px({ value: 4 }), listStyle: Web.ListStyle.None } } })

export const DemoFieldWebRecipe = Recipe.makeOverride(DemoFieldBaseRecipe, Web.Target)({})
