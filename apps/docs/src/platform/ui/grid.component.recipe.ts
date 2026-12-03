import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Variant from "@weft/design-system/Variant"
import { GridParts, GridSpanParts } from "./layout.parts.constant.ts"
import { ColumnsSchema, SpaceSchema, SpanSchema } from "./scales.ts"
import { composeSpaceVariants } from "./space.pure.ts"

export const GridBaseRecipe = Recipe.make(GridParts)({
  base: { root: { minWidth: Style.Length.Zero } },
  variants: {
    columns: Variant.make(ColumnsSchema, { "1": {}, "2": {}, "3": {}, "4": {}, "5": {}, auto: {} }, { default: "1" }),
    gap: Variant.make(SpaceSchema, composeSpaceVariants({ property: "gap" }), { default: "0" }),
    stack: Variant.makeFlag({})
  }
})

export const GridSpanBaseRecipe = Recipe.make(GridSpanParts)({
  base: { root: { minWidth: Style.Length.Zero } },
  variants: { span: Variant.make(SpanSchema, { "1": {}, "2": {}, "3": {}, "4": {}, full: {} }) }
})
