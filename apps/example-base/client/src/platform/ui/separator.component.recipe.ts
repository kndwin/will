import * as Recipe from "@weft/design-system/Recipe"
import * as Variant from "@weft/design-system/Variant"
import { OrientationSchema } from "./scales.ts"
import { SeparatorParts } from "./separator.parts.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const SeparatorBaseRecipe = Recipe.make(SeparatorParts)({
  base: { root: { flexShrink: Style.FlexFactor({ value: 0 }), background: Tokens.Gray({ value: 6 }) } },
  variants: {
    orientation: Variant.make(
      OrientationSchema,
      {
        horizontal: { root: { width: Style.Length.Fill, height: Tokens.Stroke.Border } },
        vertical: {
          root: {
            alignSelf: Style.Align.Stretch,
            width: Tokens.Stroke.Border,
            minHeight: Style.Length.Fill
          }
        }
      },
      { default: "horizontal" }
    )
  }
})
