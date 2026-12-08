import * as Recipe from "@weft/design-system/Recipe"
import * as TokenColor from "@weft/design-system/TokenColor"
import * as Variant from "@weft/design-system/Variant"
import { CodeBlockParts } from "./code-block.parts.constant.ts"
import { CodeToneSchema, ControlSizeSchema } from "./scales.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const CodeBlockBaseRecipe = Recipe.make(CodeBlockParts)({
  base: {
    root: {
      position: Style.Position.Relative,
      overflow: Style.Overflow.Hidden,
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
      gap: Tokens.Spacing({ value: 2 }),
      paddingInline: Tokens.Spacing({ value: 4 }),
      paddingBlock: Tokens.Spacing({ value: 1 })
    },
    title: {
      minWidth: Style.Length.Zero,
      overflow: Style.Overflow.Hidden,
      textOverflow: Style.TextOverflow.Ellipsis,
      whiteSpace: Style.WhiteSpace.NoWrap,
      fontFamily: Tokens.Font.Mono,
      fontSize: Tokens.Text({ value: 1 }),
      fontWeight: Tokens.Weight.Medium,
      color: Tokens.Gray({ value: 11 })
    },
    tabs: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      gap: Tokens.Spacing({ value: 1 }),
      minWidth: Style.Length.Zero,
      overflow: Style.Overflow.Hidden
    },
    tab: {
      flexShrink: Style.FlexFactor({ value: 0 }),
      paddingInline: Tokens.Spacing({ value: 2 }),
      paddingBlock: Tokens.Spacing({ value: 1 }),
      borderWidth: Style.Length.Zero,
      background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 12 }), percent: 0 }),
      whiteSpace: Style.WhiteSpace.NoWrap,
      fontFamily: Tokens.Font.Mono,
      fontSize: Tokens.Text({ value: 1 }),
      fontWeight: Tokens.Weight.Medium,
      color: Tokens.Gray({ value: 11 }),
      transitionDuration: Tokens.Motion.Fast,
      states: {
        hover: { color: Tokens.Gray({ value: 12 }) },
        selected: {
          background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 12 }), percent: 8 }),
          color: Tokens.Gray({ value: 12 })
        }
      }
    },
    copy: {
      display: Style.Display.InlineFlex,
      alignItems: Style.Align.Center,
      justifyContent: Style.Justify.Center,
      flexShrink: Style.FlexFactor({ value: 0 }),
      width: Tokens.Size.Control1,
      height: Tokens.Size.Control1,
      padding: Style.Length.Zero,
      borderWidth: Style.Length.Zero,
      background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 12 }), percent: 0 }),
      color: Tokens.Gray({ value: 11 }),
      transitionDuration: Tokens.Motion.Fast,
      states: {
        hover: {
          background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 12 }), percent: 8 }),
          color: Tokens.Gray({ value: 12 })
        },
        copied: { color: Tokens.Gray({ value: 12 }) },
        floating: {
          position: Style.Position.Absolute,
          top: Tokens.Spacing({ value: 2 }),
          right: Tokens.Spacing({ value: 2 }),
          background: Tokens.Gray({ value: 2 })
        }
      }
    },
    content: {
      margin: Style.Length.Zero,
      overflow: Style.Overflow.Auto,
      paddingBlock: Tokens.Spacing({ value: 4 }),
      fontFamily: Tokens.Font.Mono,
      lineHeight: Style.LineHeight({ value: 1.7 }),
      whiteSpace: Style.WhiteSpace.Pre,
      states: { wrap: { whiteSpace: Style.WhiteSpace.PreWrap }, collapsed: { overflow: Style.Overflow.Hidden } }
    },
    scroll: { position: Style.Position.Relative },
    scrollbar: {
      height: Tokens.Spacing({ value: 2 }),
      padding: Tokens.Stroke.Border,
      opacity: Style.Opacity({ value: 0 }),
      transitionDuration: Tokens.Motion.Fast,
      states: {
        scrolling: { opacity: Style.Opacity({ value: 1 }) },
        hovering: { opacity: Style.Opacity({ value: 1 }) },
        vertical: { height: Style.Length.Auto, width: Tokens.Spacing({ value: 2 }) }
      }
    },
    thumb: {
      height: Style.Length.Fill,
      background: Tokens.Gray({ value: 6 }),
      states: { vertical: { height: Style.Length.Auto, width: Style.Length.Fill } }
    },
    expand: {
      position: Style.Position.Absolute,
      bottom: Style.Length.Zero,
      display: Style.Display.Flex,
      alignItems: Style.Align.End,
      justifyContent: Style.Justify.Center,
      height: Tokens.Size.Header,
      paddingBottom: Tokens.Spacing({ value: 3 })
    },
    expandButton: {
      height: Tokens.Size.Control1,
      paddingInline: Tokens.Spacing({ value: 3 }),
      fontFamily: Tokens.Font.Body,
      fontSize: Tokens.Text({ value: 2 }),
      fontWeight: Tokens.Weight.Medium,
      color: Tokens.Gray({ value: 12 }),
      background: Tokens.Gray({ value: 2 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 }),
      states: { hover: { borderColor: Tokens.Gray({ value: 11 }) } }
    },
    line: {
      display: Style.Display.Block,
      paddingInline: Tokens.Spacing({ value: 4 }),
      states: {
        highlighted: { background: Tokens.Gray({ value: 3 }) },
        added: { background: Tokens.Green({ value: 3 }) },
        removed: { background: Tokens.Danger({ value: 3 }) }
      }
    },
    lineNumber: {
      minWidth: Tokens.Spacing({ value: 6 }),
      marginRight: Tokens.Spacing({ value: 4 }),
      textAlign: Style.TextAlign.Right,
      color: Tokens.Gray({ value: 11 })
    },
    token: {
      states: {
        comment: { color: Tokens.Gray({ value: 10 }), fontStyle: Style.FontStyle.Italic },
        string: { color: Tokens.Green({ value: 11 }) },
        keyword: { color: Tokens.Rose({ value: 11 }) },
        number: { color: Tokens.Blue({ value: 11 }) },
        type: { color: Tokens.Amber({ value: 11 }) },
        call: { color: Tokens.Accent({ value: 11 }) }
      }
    }
  },
  variants: {
    size: Variant.make(
      ControlSizeSchema,
      {
        1: {
          content: { fontSize: Tokens.Text({ value: 1 }), paddingBlock: Tokens.Spacing({ value: 3 }) },
          line: { paddingInline: Tokens.Spacing({ value: 3 }) }
        },
        2: { content: { fontSize: Tokens.Text.Code } }
      },
      { default: "2" }
    ),
    tone: Variant.make(
      CodeToneSchema,
      {
        default: {},
        destructive: {
          root: { borderColor: Tokens.Danger({ value: 9 }) },
          title: { color: Tokens.Danger({ value: 9 }) }
        }
      },
      { default: "default" }
    ),
    fill: Variant.makeFlag({
      root: { display: Style.Display.Flex, flexDirection: Style.FlexDirection.Column, height: Style.Length.Fill },
      tabs: { minWidth: Style.Length.Zero },
      scroll: { flexGrow: Style.FlexFactor({ value: 1 }), minHeight: Style.Length.Zero },
      viewport: { height: Style.Length.Fill }
    })
  }
})
