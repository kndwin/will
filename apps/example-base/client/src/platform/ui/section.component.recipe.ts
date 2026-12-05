import * as Recipe from "@weft/design-system/Recipe"
import * as Variant from "@weft/design-system/Variant"
import { SectionParts } from "./layout.parts.constant.ts"
import { SpaceSchema, SurfaceSchema } from "./scales.ts"
import { composeSpaceVariants } from "./space.pure.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const SectionBaseRecipe = Recipe.make(SectionParts)({
  base: {
    root: { display: Style.Display.Flex, flexDirection: Style.FlexDirection.Column, minWidth: Style.Length.Zero }
  },
  variants: {
    gap: Variant.make(SpaceSchema, composeSpaceVariants({ property: "gap" }), { default: "0" }),
    pad: Variant.make(SpaceSchema, composeSpaceVariants({ property: "padding" }), { default: "0" }),
    surface: Variant.make(
      SurfaceSchema,
      {
        none: {},
        base: { root: { background: Tokens.Gray({ value: 1 }), color: Tokens.Gray({ value: 12 }) } },
        muted: {
          root: { background: Tokens.Gray({ value: 3 }), color: Tokens.Gray({ value: 12 }) }
        },
        card: {
          root: {
            background: Tokens.Gray({ value: 1 }),
            color: Tokens.Gray({ value: 12 }),
            borderWidth: Tokens.Stroke.Border,
            borderStyle: Style.BorderStyle.Solid,
            borderColor: Tokens.Gray({ value: 6 }),
            overflow: Style.Overflow.Hidden
          }
        }
      },
      { default: "none" }
    ),
    divided: Variant.makeFlag({})
  }
})
