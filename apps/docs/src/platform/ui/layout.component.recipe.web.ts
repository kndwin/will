import { themedScrollbar } from "./scrollbar.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as TokenLength from "@weft/design-system/TokenLength"
import * as Tokens from "./tokens.ts"
import {
  LayoutBaseRecipe,
  LayoutHeaderBaseRecipe,
  LayoutPanelBaseRecipe,
  LayoutContentBaseRecipe,
  LayoutFooterBaseRecipe,
  LayoutSlotBaseRecipe
} from "./layout.component.recipe.ts"

export const LayoutWebRecipe = Recipe.makeOverride(
  LayoutBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      display: Web.Display.Grid,
      gridTemplateColumns: Web.GridTemplate({
        value: [Style.Length.Auto, Web.MinMax({ min: Style.Length.Zero, max: Web.Fr({ value: 1 }) }), Style.Length.Auto]
      }),
      gridTemplateRows: Web.GridTemplate({ value: [Style.Length.Auto, Web.Fr({ value: 1 }), Style.Length.Auto] }),
      gridTemplateAreas: Web.GridAreas({
        value: [
          ["header", "header", "header"],
          ["start", "content", "end"],
          ["footer", "footer", "footer"]
        ]
      }),
      minHeight: Web.Vh({ value: 100 }),
      media: {
        narrow: {
          gridTemplateColumns: Web.GridTemplate({
            value: [Web.MinMax({ min: Style.Length.Zero, max: Web.Fr({ value: 1 }) })]
          }),
          gridTemplateRows: Web.GridTemplate({ value: [Style.Length.Auto] }),
          gridTemplateAreas: Web.GridAreas({ value: [["header"], ["start"], ["content"], ["end"], ["footer"]] })
        }
      }
    }
  }
})

export const LayoutHeaderWebRecipe = Recipe.makeOverride(
  LayoutHeaderBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      gridArea: Web.GridArea({ value: "header" }),
      boxSizing: Web.BoxSizing.BorderBox,
      position: Web.Position.Sticky,
      zIndex: Web.ZIndex({ value: 10 }),
      borderBottomWidth: Tokens.Stroke.Border,
      media: {
        narrow: {
          gap: Tokens.Spacing({ value: 2 }),
          paddingInline: Tokens.Spacing({ value: 3 })
        }
      }
    }
  }
})

export const LayoutPanelWebRecipe = Recipe.makeOverride(
  LayoutPanelBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      boxSizing: Web.BoxSizing.BorderBox,
      position: Web.Position.Sticky,
      alignSelf: Web.Align.Start,
      maxHeight: TokenLength.makeCalc`100vh - ${Tokens.Size.Header}`,
      overflowY: Style.Overflow.Auto,
      ...themedScrollbar,
      media: {
        narrow: {
          position: Web.Position.Static,
          maxHeight: Style.Length.NoLimit,
          width: Style.Length.Auto,
          padding: Tokens.Spacing({ value: 4 })
        }
      }
    }
  },
  variants: {
    side: {
      start: {
        root: { gridArea: Web.GridArea({ value: "start" }), borderRightWidth: Tokens.Stroke.Border }
      },
      end: {
        root: {
          gridArea: Web.GridArea({ value: "end" }),
          borderLeftWidth: Tokens.Stroke.Border,
          media: { narrow: { borderLeftWidth: Style.Length.Zero, borderTopWidth: Tokens.Stroke.Border } }
        }
      }
    },
    drawer: {
      true: {
        root: {
          media: {
            narrow: {
              position: Web.Position.Fixed,
              top: Tokens.Size.Header,
              right: Style.Length.Zero,
              bottom: Style.Length.Zero,
              left: Style.Length.Zero,
              zIndex: Web.ZIndex({ value: 9 }),
              alignSelf: Web.Align.Stretch,
              width: Style.Length.Auto,
              height: Style.Length.Auto,
              maxHeight: Style.Length.NoLimit,
              overflowY: Style.Overflow.Auto,
              background: Tokens.Gray({ value: 1 }),
              borderRightWidth: Style.Length.Zero
            }
          }
        }
      }
    },
    collapse: { true: { root: { media: { narrow: { display: Style.Display.None } } } } },
    flush: {
      true: {
        root: {
          height: TokenLength.makeCalc`100vh - ${Tokens.Size.Header}`,
          overflowY: Style.Overflow.Hidden,
          media: { narrow: { height: Style.Length.Auto, padding: Style.Length.Zero } }
        }
      }
    }
  }
})

export const LayoutContentWebRecipe = Recipe.makeOverride(
  LayoutContentBaseRecipe,
  Web.Target
)({
  base: {
    root: {
      gridArea: Web.GridArea({ value: "content" }),
      boxSizing: Web.BoxSizing.BorderBox,
      media: { narrow: { paddingInline: Tokens.Spacing({ value: 4 }), paddingBlock: Tokens.Spacing({ value: 6 }) } }
    }
  }
})

export const LayoutFooterWebRecipe = Recipe.makeOverride(
  LayoutFooterBaseRecipe,
  Web.Target
)({
  base: { root: { gridArea: Web.GridArea({ value: "footer" }), borderTopWidth: Tokens.Stroke.Border } }
})

export const LayoutSlotWebRecipe = Recipe.makeOverride(
  LayoutSlotBaseRecipe,
  Web.Target
)({
  variants: {
    show: {
      narrow: {
        root: {
          display: Style.Display.None,
          media: { narrow: { display: Style.Display.Flex } }
        }
      },
      wide: { root: { media: { narrow: { display: Style.Display.None } } } }
    }
  }
})
