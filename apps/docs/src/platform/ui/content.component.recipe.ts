import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Variant from "@weft/design-system/Variant"
import {
  ContentCellParts,
  ContentColumnParts,
  ContentEntryParts,
  ContentScrollParts,
  ContentTableParts,
  HeroParts
} from "./content.parts.constant.ts"
import { ContentColumnWidthSchema } from "./scales.ts"
import * as Tokens from "./tokens.ts"

const column = { display: Style.Display.Flex, flexDirection: Style.FlexDirection.Column, minWidth: Style.Length.Zero }

export const ContentColumnBaseRecipe = Recipe.make(ContentColumnParts)({
  base: { root: { ...column, gap: Tokens.Spacing({ value: 8 }) } },
  variants: {
    width: Variant.make(
      ContentColumnWidthSchema,
      {
        page: { root: { maxWidth: Style.Length.Px({ value: 832 }) } },
        wide: { root: { maxWidth: Style.Length.Px({ value: 1216 }), marginInline: Style.Length.Auto } }
      },
      { default: "page" }
    )
  }
})

export const ContentScrollBaseRecipe = Recipe.make(ContentScrollParts)({
  base: {
    root: {
      background: Tokens.Gray({ value: 1 }),
      color: Tokens.Gray({ value: 12 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 })
    }
  }
})

export const ContentTableBaseRecipe = Recipe.make(ContentTableParts)({
  base: { root: { width: Style.Length.Fill } }
})

export const ContentCellBaseRecipe = Recipe.make(ContentCellParts)({
  base: {
    root: {
      paddingBlock: Style.Length.Px({ value: 8 }),
      paddingInline: Style.Length.Px({ value: 12 }),
      textAlign: Style.TextAlign.Left,
      fontSize: Tokens.Text({ value: 2 }),
      lineHeight: Style.LineHeight({ value: 1.55 }),
      fontWeight: Tokens.Weight.Regular,
      color: Tokens.Gray({ value: 12 })
    }
  },
  variants: {
    head: Variant.makeFlag({
      root: { fontSize: Tokens.Text({ value: 1 }), fontWeight: Tokens.Weight.Semibold, color: Tokens.Gray({ value: 11 }) }
    })
  }
})

export const ContentEntryBaseRecipe = Recipe.make(ContentEntryParts)({
  base: {
    root: {
      ...column,
      gap: Tokens.Spacing({ value: 2 }),
      paddingBlock: Style.Length.Px({ value: 16 }),
      paddingInline: Style.Length.Px({ value: 20 })
    }
  },
  variants: { divided: Variant.makeFlag({}) }
})

export const HeroBaseRecipe = Recipe.make(HeroParts)({
  base: {
    root: {
      ...column,
      alignItems: Style.Align.Center,
      gap: Tokens.Spacing({ value: 4 }),
      paddingTop: Style.Length.Px({ value: 48 }),
      paddingBottom: Style.Length.Px({ value: 8 }),
      textAlign: Style.TextAlign.Center
    }
  }
})
