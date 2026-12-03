import * as Recipe from "@weft/design-system/Recipe"
import * as TokenColor from "@weft/design-system/TokenColor"
import { TabsParts } from "./tabs.parts.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const TabsBaseRecipe = Recipe.make(TabsParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      gap: Tokens.Spacing({ value: 4 }),
      width: Style.Length.Fill,
      fontFamily: Tokens.Font.Body
    },
    list: { position: Style.Position.Relative, display: Style.Display.Flex, gap: Tokens.Spacing({ value: 1 }) },
    tab: {
      height: Tokens.Size.Control2,
      paddingInline: Tokens.Spacing({ value: 3 }),
      fontFamily: Tokens.Font.Body,
      fontSize: Tokens.Text({ value: 2 }),
      fontWeight: Tokens.Weight.Medium,
      color: Tokens.Gray({ value: 11 }),
      background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 1 }), percent: 0 }),
      borderWidth: Style.Length.Zero,
      transitionDuration: Tokens.Motion.Fast,
      states: {
        hover: { color: Tokens.Gray({ value: 12 }) },
        active: { color: Tokens.Gray({ value: 12 }) },
        disabled: { opacity: Style.Opacity({ value: 0.5 }) }
      }
    },
    indicator: {
      position: Style.Position.Absolute,
      height: Tokens.Stroke.Focus,
      background: Tokens.Accent({ value: 9 }),
      transitionDuration: Tokens.Motion.Fast
    },
    panel: {
      fontSize: Tokens.Text({ value: 2 }),
      color: Tokens.Gray({ value: 12 }),
      lineHeight: Style.LineHeight({ value: 1.6 })
    }
  }
})
