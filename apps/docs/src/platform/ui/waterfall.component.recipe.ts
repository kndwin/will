import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Variant from "@weft/design-system/Variant"
import { WaterfallBarToneSchema, WaterfallCellToneSchema } from "./scales.ts"
import * as Tokens from "./tokens.ts"
import {
  WaterfallBarParts,
  WaterfallCellParts,
  WaterfallGroupParts,
  WaterfallMarkParts,
  WaterfallParts,
  WaterfallRowParts,
  WaterfallTickParts,
  WaterfallTrackParts
} from "./waterfall.parts.constant.ts"

export const WaterfallBaseRecipe = Recipe.make(WaterfallParts)({
  base: {
    root: {
      flexGrow: Style.FlexFactor({ value: 1 }),
      minHeight: Style.Length.Zero,
      fontFamily: Tokens.Font.Mono,
      fontSize: Style.Length.Px({ value: 12 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 5 }),
      background: Tokens.Gray({ value: 1 })
    }
  }
})

export const WaterfallRowBaseRecipe = Recipe.make(WaterfallRowParts)({
  base: {
    root: {
      alignItems: Style.Align.Center,
      whiteSpace: Style.WhiteSpace.NoWrap,
      height: Style.Length.Px({ value: 26 }),
      paddingInline: Style.Length.Px({ value: 10 }),
      columnGap: Style.Length.Px({ value: 12 })
    }
  },
  variants: { head: Variant.makeFlag({}) }
})

export const WaterfallGroupBaseRecipe = Recipe.make(WaterfallGroupParts)({
  base: { root: { margin: Style.Length.Zero, padding: Style.Length.Zero } }
})

export const WaterfallCellBaseRecipe = Recipe.make(WaterfallCellParts)({
  base: {
    root: { minWidth: Style.Length.Zero, overflow: Style.Overflow.Hidden, textOverflow: Style.TextOverflow.Ellipsis }
  },
  variants: {
    tone: Variant.make(
      WaterfallCellToneSchema,
      {
        ink: { root: { color: Tokens.Gray({ value: 12 }) } },
        kind: { root: { color: Tokens.Gray({ value: 9 }) } },
        muted: { root: { color: Tokens.Gray({ value: 10 }) } },
        green: { root: { color: Tokens.Green({ value: 11 }) } },
        rose: { root: { color: Tokens.Rose({ value: 11 }) } },
        amber: { root: { color: Tokens.Amber({ value: 11 }) } },
        blue: { root: { color: Tokens.Blue({ value: 11 }) } }
      },
      { default: "ink" }
    ),
    small: Variant.makeFlag({ root: { fontSize: Style.Length.Px({ value: 11 }) } })
  }
})

export const WaterfallTrackBaseRecipe = Recipe.make(WaterfallTrackParts)({
  base: {
    root: { position: Style.Position.Relative, alignSelf: Style.Align.Stretch, overflow: Style.Overflow.Hidden }
  }
})

export const WaterfallBarBaseRecipe = Recipe.make(WaterfallBarParts)({
  base: {
    root: {
      position: Style.Position.Absolute,
      top: Style.Length.Px({ value: 7 }),
      height: Style.Length.Px({ value: 12 }),
      minWidth: Style.Length.Px({ value: 4 }),
      transitionDuration: Tokens.Motion.Fast
    }
  },
  variants: {
    tone: Variant.make(
      WaterfallBarToneSchema,
      {
        ink: { root: { background: Tokens.Gray({ value: 12 }) } },
        queued: { root: { background: Tokens.Gray({ value: 6 }) } },
        green: { root: { background: Tokens.Green({ value: 9 }) } },
        rose: { root: { background: Tokens.Rose({ value: 9 }) } },
        amber: { root: { background: Tokens.Amber({ value: 9 }) } },
        blue: { root: { background: Tokens.Blue({ value: 9 }) } }
      },
      { default: "ink" }
    )
  }
})

export const WaterfallMarkBaseRecipe = Recipe.make(WaterfallMarkParts)({
  base: {
    root: {
      position: Style.Position.Absolute,
      top: Style.Length.Zero,
      bottom: Style.Length.Zero,
      transitionDuration: Tokens.Motion.Fast
    }
  }
})

export const WaterfallTickBaseRecipe = Recipe.make(WaterfallTickParts)({
  base: {
    root: {
      position: Style.Position.Absolute,
      top: Style.Length.Zero,
      bottom: Style.Length.Zero,
      paddingLeft: Style.Length.Px({ value: 4 }),
      fontSize: Style.Length.Px({ value: 11 }),
      lineHeight: Style.LineHeight({ value: 2.36 }),
      color: Tokens.Gray({ value: 10 }),
      transitionDuration: Tokens.Motion.Fast
    }
  }
})
