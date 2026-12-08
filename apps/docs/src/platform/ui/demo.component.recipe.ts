import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Variant from "@weft/design-system/Variant"
import {
  DemoCardBodyParts,
  DemoCardFootParts,
  DemoCardHeadParts,
  DemoCardParts,
  DemoFieldParts,
  DemoFillParts,
  DemoFrameParts,
  DemoItemParts,
  DemoListParts,
  DemoPaneParts,
  DemoRecordParts,
  DemoSplitParts
} from "./demo.parts.constant.ts"
import {
  DemoFieldWidthSchema,
  DemoPanePadSchema,
  DemoPaneSizeSchema,
  DemoSplitRatioSchema,
  SpaceSchema
} from "./scales.ts"
import { composeSpaceVariants } from "./space.pure.ts"
import * as Tokens from "./tokens.ts"

const px = (value: number) => Style.Length.Px({ value })

const one = Style.FlexFactor({ value: 1 })

export const DemoFrameBaseRecipe = Recipe.make(DemoFrameParts)({
  base: {
    root: {
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 5 }),
      overflow: Style.Overflow.Hidden,
      background: Tokens.Gray({ value: 1 })
    }
  }
})

export const DemoSplitBaseRecipe = Recipe.make(DemoSplitParts)({
  base: { root: { minWidth: Style.Length.Zero } },
  variants: {
    ratio: Variant.make(DemoSplitRatioSchema, { code: {}, strip: {} }, { default: "code" }),
    band: Variant.makeFlag({ root: { background: Tokens.Gray({ value: 2 }) } })
  }
})

export const DemoPaneBaseRecipe = Recipe.make(DemoPaneParts)({
  base: {
    root: { display: Style.Display.Flex, flexDirection: Style.FlexDirection.Column, minWidth: Style.Length.Zero }
  },
  variants: {
    size: Variant.make(
      DemoPaneSizeSchema,
      { auto: {}, tall: { root: { height: px(520) } }, short: { root: { height: px(380) } } },
      { default: "auto" }
    ),
    pad: Variant.make(
      DemoPanePadSchema,
      {
        "3": { root: { padding: px(12) } },
        "5": { root: { padding: px(20) } },
        strip: { root: { paddingBlock: px(14), paddingInline: px(20) } }
      },
      { default: "3" }
    ),
    gap: Variant.make(SpaceSchema, composeSpaceVariants({ property: "gap" }), { default: "0" }),
    divided: Variant.makeFlag({})
  }
})

export const DemoCardBaseRecipe = Recipe.make(DemoCardParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      flexGrow: one,
      minHeight: Style.Length.Zero,
      background: Tokens.Gray({ value: 2 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 5 }),
      overflow: Style.Overflow.Hidden
    }
  }
})

export const DemoCardHeadBaseRecipe = Recipe.make(DemoCardHeadParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Baseline,
      justifyContent: Style.Justify.Between,
      paddingTop: px(18),
      paddingInline: px(20),
      paddingBottom: px(14)
    }
  }
})

export const DemoCardBodyBaseRecipe = Recipe.make(DemoCardBodyParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      gap: px(4),
      padding: px(12),
      flexGrow: one,
      minHeight: Style.Length.Zero
    }
  }
})

export const DemoCardFootBaseRecipe = Recipe.make(DemoCardFootParts)({
  base: {
    root: {
      paddingBlock: px(10),
      paddingInline: px(20),
      minHeight: px(18),
      fontFamily: Tokens.Font.Mono,
      fontSize: px(12),
      color: Tokens.Rose({ value: 11 })
    }
  }
})

export const DemoItemBaseRecipe = Recipe.make(DemoItemParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      gap: px(12),
      paddingBlock: px(9),
      paddingInline: px(10),
      margin: Style.Length.Zero
    }
  },
  variants: {
    add: Variant.makeFlag({
      root: {
        width: Style.Length.Fill,
        borderWidth: Style.Length.Zero,
        background: Tokens.Gray({ value: 3 }),
        color: Tokens.Gray({ value: 9 }),
        fontFamily: Tokens.Font.Body,
        fontSize: px(15),
        textAlign: Style.TextAlign.Left
      }
    })
  }
})

export const DemoFillBaseRecipe = Recipe.make(DemoFillParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      flexGrow: one,
      minWidth: Style.Length.Zero
    }
  }
})

export const DemoListBaseRecipe = Recipe.make(DemoListParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      margin: Style.Length.Zero,
      padding: Style.Length.Zero
    }
  },
  variants: {
    mono: Variant.makeFlag({ root: { fontFamily: Tokens.Font.Mono, fontSize: px(12) } }),
    scroll: Variant.makeFlag({ root: { flexGrow: one, minHeight: Style.Length.Zero } })
  }
})

export const DemoRecordBaseRecipe = Recipe.make(DemoRecordParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      gap: px(12),
      paddingBlock: px(3),
      paddingInline: px(6),
      whiteSpace: Style.WhiteSpace.NoWrap
    }
  }
})

export const DemoFieldBaseRecipe = Recipe.make(DemoFieldParts)({
  base: { root: { flexShrink: Style.FlexFactor({ value: 0 }) } },
  variants: {
    width: Variant.make(
      DemoFieldWidthSchema,
      {
        id: { root: { width: px(44), color: Tokens.Gray({ value: 9 }) } },
        grow: {
          root: {
            flexGrow: one,
            flexShrink: one,
            minWidth: Style.Length.Zero,
            overflow: Style.Overflow.Hidden,
            textOverflow: Style.TextOverflow.Ellipsis
          }
        },
        total: { root: { width: px(36), textAlign: Style.TextAlign.Right } },
        status: { root: { width: px(52) } },
        receipt: { root: { width: px(44) } }
      },
      { default: "grow" }
    )
  }
})
