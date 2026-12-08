import * as Recipe from "@weft/design-system/Recipe"
import * as Variant from "@weft/design-system/Variant"
import {
  LayoutParts,
  LayoutContentParts,
  LayoutFooterParts,
  LayoutHeaderParts,
  LayoutPanelParts,
  LayoutSlotParts
} from "./layout.parts.constant.ts"
import { ShowSchema, SideSchema } from "./scales.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const LayoutBaseRecipe = Recipe.make(LayoutParts)({
  base: {
    root: {
      background: Tokens.Gray({ value: 1 }),
      color: Tokens.Gray({ value: 12 }),
      fontFamily: Tokens.Font.Body,
      fontSize: Tokens.Text({ value: 2 }),
      lineHeight: Style.LineHeight({ value: 1.6 })
    }
  }
})

export const LayoutHeaderBaseRecipe = Recipe.make(LayoutHeaderParts)({
  base: {
    root: {
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 }),
      borderWidth: Style.Length.Zero,
      top: Style.Length.Zero,
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      justifyContent: Style.Justify.Between,
      gap: Tokens.Spacing({ value: 4 }),
      height: Tokens.Size.Header,
      paddingInline: Tokens.Spacing({ value: 6 }),
      background: Tokens.Gray({ value: 1 })
    }
  }
})

export const LayoutPanelBaseRecipe = Recipe.make(LayoutPanelParts)({
  base: {
    root: {
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 }),
      borderWidth: Style.Length.Zero,
      top: Tokens.Size.Header,
      padding: Tokens.Spacing({ value: 6 })
    }
  },
  variants: {
    side: Variant.make(
      SideSchema,
      {
        start: { root: { width: Tokens.Size.Sidebar } },
        end: { root: { width: Tokens.Size.Panel, background: Tokens.Gray({ value: 1 }) } }
      },
      { default: "start" }
    ),
    flush: Variant.makeFlag({ root: { padding: Style.Length.Zero } }),
    drawer: Variant.makeFlag({ root: {} }),
    collapse: Variant.makeFlag({ root: {} })
  }
})

export const LayoutContentBaseRecipe = Recipe.make(LayoutContentParts)({
  base: {
    root: {
      minWidth: Style.Length.Zero,
      maxWidth: Tokens.Size.Content,
      paddingInline: Tokens.Spacing({ value: 12 }),
      paddingBlock: Tokens.Spacing({ value: 8 })
    }
  },
  variants: { wide: Variant.makeFlag({ root: { maxWidth: Style.Length.NoLimit } }) }
})

export const LayoutFooterBaseRecipe = Recipe.make(LayoutFooterParts)({
  base: {
    root: {
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 }),
      borderWidth: Style.Length.Zero,
      paddingInline: Tokens.Spacing({ value: 6 }),
      paddingBlock: Tokens.Spacing({ value: 4 }),
      color: Tokens.Gray({ value: 11 })
    }
  }
})

export const LayoutSlotBaseRecipe = Recipe.make(LayoutSlotParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      gap: Tokens.Spacing({ value: 2 }),
      minWidth: Style.Length.Zero
    }
  },
  variants: {
    show: Variant.make(
      ShowSchema,
      { always: { root: {} }, narrow: { root: {} }, wide: { root: {} } },
      { default: "always" }
    )
  }
})
