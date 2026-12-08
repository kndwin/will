import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import * as Recipe from "@weft/design-system/Recipe"
import * as TokenColor from "@weft/design-system/TokenColor"
import * as TokenLength from "@weft/design-system/TokenLength"
import * as Tokens from "./tokens.ts"
import { CodeBlockBaseRecipe } from "./code-block.component.recipe.ts"

export const CodeBlockWebRecipe = Recipe.makeOverride(
  CodeBlockBaseRecipe,
  Web.Target
)({
  base: {
    root: { borderRadius: Tokens.Radius.Container },
    tab: { borderRadius: Tokens.Radius.Control, cursor: Web.Cursor.Pointer },
    header: {
      borderBottomWidth: Tokens.Stroke.Border,
      borderBottomStyle: Style.BorderStyle.Solid,
      borderBottomColor: Tokens.Gray({ value: 6 })
    },
    copy: {
      borderRadius: Tokens.Radius.Control,
      cursor: Web.Cursor.Pointer,
      transitionProperty: Web.TransitionProperty({ value: ["background-color", "color"] }),
      states: {
        focusVisible: {
          outlineStyle: Web.OutlineStyle.Solid,
          outlineWidth: Tokens.Stroke.Focus,
          outlineColor: Tokens.Accent({ value: 8 })
        },
        floating: { zIndex: Web.ZIndex({ value: 1 }) }
      }
    },
    content: {
      tabSize: Web.TabSize({ value: 2 }),
      states: {
        wrap: { overflowWrap: Web.OverflowWrap.Anywhere },
        focusVisible: { outline: Web.Outline.None },
        collapsed: { maxHeight: TokenLength.makeCalc`${Tokens.Size.Header} * 2` }
      }
    },
    scrollbar: { transitionProperty: Web.TransitionProperty({ value: ["opacity"] }) },
    thumb: { borderRadius: Tokens.Radius.Full },
    expand: {
      insetInline: Style.Length.Zero,
      backgroundImage: Web.LinearGradient({
        direction: "to bottom",
        stops: [TokenColor.makeAlpha({ color: Tokens.Gray({ value: 2 }), percent: 0 }), Tokens.Gray({ value: 2 })]
      })
    },
    expandButton: {
      borderRadius: Tokens.Radius.Control,
      boxShadow: Tokens.Shadow.Control,
      cursor: Web.Cursor.Pointer,
      states: {
        focusVisible: {
          outlineStyle: Web.OutlineStyle.Solid,
          outlineWidth: Tokens.Stroke.Focus,
          outlineOffset: Tokens.Stroke.FocusOffset,
          outlineColor: Tokens.Accent({ value: 8 })
        }
      }
    },
    lineNumber: { display: Web.Display.InlineBlock, userSelect: Web.UserSelect.None }
  },
  variants: {
    fill: {
      true: {
        root: { boxSizing: Web.BoxSizing.BorderBox },
        tabs: { overflowX: Style.Overflow.Auto, scrollbarWidth: Web.ScrollbarWidth.None }
      }
    }
  }
})
