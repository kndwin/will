import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as TokenLength from "@weft/design-system/TokenLength"
import * as Tokens from "./tokens.ts"
import { TabsBaseRecipe } from "./tabs.component.recipe.ts"

export const TabsWebRecipe = Recipe.makeOverride(
  TabsBaseRecipe,
  Web.Target
)({
  base: {
    list: {
      borderBottomWidth: Tokens.Stroke.Border,
      borderBottomStyle: Style.BorderStyle.Solid,
      borderBottomColor: Tokens.Gray({ value: 6 })
    },
    tab: {
      borderRadius: Tokens.Radius.Control,
      cursor: Web.Cursor.Pointer,
      transitionProperty: Web.TransitionProperty({ value: ["color"] }),
      states: {
        focusVisible: {
          outlineStyle: Web.OutlineStyle.Solid,
          outlineWidth: Tokens.Stroke.Focus,
          outlineOffset: Tokens.Stroke.FocusOffset,
          outlineColor: Tokens.Accent({ value: 8 })
        },
        disabled: { cursor: Web.Cursor.NotAllowed }
      }
    },
    indicator: {
      bottom: TokenLength.makeCalc`-1 * ${Tokens.Stroke.Border}`,
      left: TokenLength.makeCalc`var(--active-tab-left)`,
      width: TokenLength.makeCalc`var(--active-tab-width)`,
      borderRadius: Tokens.Radius.Full,
      transitionProperty: Web.TransitionProperty({ value: ["left", "width"] })
    },
    panel: { outlineStyle: Web.OutlineStyle.None }
  }
})
