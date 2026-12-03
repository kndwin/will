import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"
import { StepDiagramParts } from "./step-diagram.parts.constant.ts"

export const StepDiagramBaseRecipe = Recipe.make(StepDiagramParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      gap: Tokens.Spacing({ value: 4 }),
      padding: Tokens.Spacing({ value: 4 }),
      background: Tokens.Gray({ value: 2 }),
      color: Tokens.Gray({ value: 12 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 })
    },
    header: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      justifyContent: Style.Justify.Between,
      gap: Tokens.Spacing({ value: 3 })
    },
    title: { margin: Style.Length.Zero, fontSize: Tokens.Text({ value: 2 }), fontWeight: Tokens.Weight.Semibold },
    counter: { fontFamily: Tokens.Font.Mono, fontSize: Tokens.Text({ value: 1 }), color: Tokens.Gray({ value: 11 }) },
    canvas: { width: Style.Length.Fill },
    edges: { width: Style.Length.Fill, height: Style.Length.Fill },
    node: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      alignItems: Style.Align.Center,
      gap: Tokens.Spacing({ value: 1 }),
      paddingBlock: Tokens.Spacing({ value: 2 }),
      paddingInline: Tokens.Spacing({ value: 4 }),
      background: Tokens.Gray({ value: 1 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 }),
      transitionDuration: Tokens.Motion.Fast,
      states: {
        muted: { borderStyle: Style.BorderStyle.Dashed, color: Tokens.Gray({ value: 11 }) },
        active: { borderColor: Tokens.Accent({ value: 9 }), background: Tokens.Accent({ value: 3 }) }
      }
    },
    nodeLabel: {
      fontFamily: Tokens.Font.Mono,
      fontSize: Tokens.Text({ value: 2 }),
      fontWeight: Tokens.Weight.Semibold
    },
    nodeCaption: { fontSize: Tokens.Text({ value: 1 }), color: Tokens.Gray({ value: 11 }) },
    track: { display: Style.Display.Flex, gap: Tokens.Spacing({ value: 1 }) },
    segment: {
      flexGrow: Style.FlexFactor({ value: 1 }),
      height: Tokens.Spacing({ value: 1 }),
      padding: Style.Length.Zero,
      borderWidth: Style.Length.Zero,
      background: Tokens.Gray({ value: 5 }),
      transitionDuration: Tokens.Motion.Fast,
      states: {
        hover: { background: Tokens.Gray({ value: 7 }) },
        done: { background: Tokens.Accent({ value: 9 }) }
      }
    },
    footer: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      justifyContent: Style.Justify.Between,
      gap: Tokens.Spacing({ value: 3 })
    },
    caption: { margin: Style.Length.Zero, fontSize: Tokens.Text({ value: 2 }), color: Tokens.Gray({ value: 11 }) },
    controls: {
      display: Style.Display.Flex,
      flexShrink: Style.FlexFactor({ value: 0 }),
      gap: Tokens.Spacing({ value: 1 })
    }
  }
})
