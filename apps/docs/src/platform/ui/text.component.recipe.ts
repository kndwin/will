import * as Recipe from "@weft/design-system/Recipe"
import * as Variant from "@weft/design-system/Variant"
import { TextParts } from "./text.parts.constant.ts"
import { TextMeasureSchema, TextSizeSchema, TextToneSchema, TextWeightSchema } from "./scales.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const TextBaseRecipe = Recipe.make(TextParts)({
  base: { root: { margin: Style.Length.Zero, minWidth: Style.Length.Zero } },
  variants: {
    size: Variant.make(TextSizeSchema, {
      1: { root: { fontSize: Tokens.Text({ value: 1 }), lineHeight: Style.LineHeight({ value: 1.5 }) } },
      2: { root: { fontSize: Tokens.Text({ value: 2 }), lineHeight: Style.LineHeight({ value: 1.55 }) } },
      3: { root: { fontSize: Tokens.Text({ value: 3 }), lineHeight: Style.LineHeight({ value: 1.6 }) } },
      4: { root: { fontSize: Tokens.Text({ value: 4 }), lineHeight: Style.LineHeight({ value: 1.55 }) } },
      5: { root: { fontSize: Tokens.Text({ value: 5 }), lineHeight: Style.LineHeight({ value: 1.35 }) } },
      6: { root: { fontSize: Tokens.Text({ value: 6 }), lineHeight: Style.LineHeight({ value: 1.2 }) } }
    }),
    tone: Variant.make(TextToneSchema, {
      default: { root: { color: Tokens.Gray({ value: 12 }) } },
      muted: { root: { color: Tokens.Gray({ value: 11 }) } },
      accent: { root: { color: Tokens.Accent({ value: 9 }) } },
      danger: { root: { color: Tokens.Danger({ value: 9 }) } }
    }),
    weight: Variant.make(TextWeightSchema, {
      regular: { root: { fontWeight: Tokens.Weight.Regular } },
      medium: { root: { fontWeight: Tokens.Weight.Medium } },
      semibold: { root: { fontWeight: Tokens.Weight.Semibold } }
    }),
    mono: Variant.makeFlag({ root: { fontFamily: Tokens.Font.Mono } }),
    truncate: Variant.makeFlag({
      root: {
        overflow: Style.Overflow.Hidden,
        textOverflow: Style.TextOverflow.Ellipsis,
        whiteSpace: Style.WhiteSpace.NoWrap
      }
    }),
    caps: Variant.makeFlag({ root: { textTransform: Style.TextTransform.Uppercase } }),
    relaxed: Variant.makeFlag({ root: { lineHeight: Style.LineHeight({ value: 1.65 }) } }),
    display: Variant.makeFlag({
      root: { fontSize: Style.Length.Px({ value: 48 }), lineHeight: Style.LineHeight({ value: 1 }) }
    }),
    measure: Variant.make(TextMeasureSchema, {
      narrow: { root: { maxWidth: Style.Length.Px({ value: 608 }) } },
      wide: { root: { maxWidth: Style.Length.Px({ value: 704 }) } }
    }),
    wrap: Variant.makeFlag({ root: { whiteSpace: Style.WhiteSpace.PreWrap } }),
    scroll: Variant.makeFlag({ root: { overflow: Style.Overflow.Auto } })
  }
})
