import * as Recipe from "@weft/design-system/Recipe"
import * as Variant from "@weft/design-system/Variant"
import { StackParts, StackItemParts } from "./layout.parts.constant.ts"
import { AlignSchema, DirectionSchema, JustifySchema, SpaceSchema } from "./scales.ts"
import { composeSpaceVariants } from "./space.pure.ts"
import * as Style from "@weft/design-system/Style"

export const StackBaseRecipe = Recipe.make(StackParts)({
  base: { root: { display: Style.Display.Flex, minWidth: Style.Length.Zero } },
  variants: {
    direction: Variant.make(
      DirectionSchema,
      {
        row: { root: { flexDirection: Style.FlexDirection.Row } },
        column: { root: { flexDirection: Style.FlexDirection.Column } }
      },
      { default: "column" }
    ),
    gap: Variant.make(SpaceSchema, composeSpaceVariants({ property: "gap" }), { default: "0" }),
    align: Variant.make(AlignSchema, {
      start: { root: { alignItems: Style.Align.Start } },
      center: { root: { alignItems: Style.Align.Center } },
      end: { root: { alignItems: Style.Align.End } },
      stretch: { root: { alignItems: Style.Align.Stretch } },
      baseline: { root: { alignItems: Style.Align.Baseline } }
    }),
    justify: Variant.make(JustifySchema, {
      start: { root: { justifyContent: Style.Justify.Start } },
      center: { root: { justifyContent: Style.Justify.Center } },
      end: { root: { justifyContent: Style.Justify.End } },
      between: { root: { justifyContent: Style.Justify.Between } }
    }),
    wrap: Variant.makeFlag({ root: { flexWrap: Style.FlexWrap.Wrap } })
  }
})

export const StackItemBaseRecipe = Recipe.make(StackItemParts)({
  base: { root: { minWidth: Style.Length.Zero } },
  variants: {
    grow: Variant.makeFlag({ root: { flexGrow: Style.FlexFactor({ value: 1 }) } }),
    fixed: Variant.makeFlag({ root: { flexShrink: Style.FlexFactor({ value: 0 }) } }),
    fill: Variant.makeFlag({ root: { width: Style.Length.Fill } })
  }
})
