import * as Recipe from "@weft/design-system/Recipe"
import * as Style from "@weft/design-system/Style"
import * as Web from "@weft/engine-html-css/Web"
import * as Tokens from "./tokens.ts"
import { StepDiagramBaseRecipe } from "./step-diagram.component.recipe.ts"

export const StepDiagramWebRecipe = Recipe.makeOverride(
  StepDiagramBaseRecipe,
  Web.Target
)({
  base: {
    root: { boxSizing: Web.BoxSizing.BorderBox, borderRadius: Tokens.Radius.Container },
    canvas: { position: Style.Position.Relative },
    edges: {
      position: Style.Position.Absolute,
      top: Style.Length.Zero,
      left: Style.Length.Zero,
      overflow: Style.Overflow.Visible
    },
    node: {
      position: Style.Position.Absolute,
      boxSizing: Web.BoxSizing.BorderBox,
      transform: Web.Translate({ x: Style.Length.Percent({ value: -50 }), y: Style.Length.Percent({ value: -50 }) }),
      whiteSpace: Style.WhiteSpace.NoWrap,
      borderRadius: Tokens.Radius.Control,
      transitionProperty: Web.TransitionProperty({ value: ["border-color", "background-color"] })
    },
    segment: {
      borderRadius: Tokens.Radius.Full,
      cursor: Web.Cursor.Pointer,
      transitionProperty: Web.TransitionProperty({ value: ["background-color"] }),
      states: {
        focusVisible: {
          outlineStyle: Web.OutlineStyle.Solid,
          outlineWidth: Tokens.Stroke.Focus,
          outlineOffset: Tokens.Stroke.FocusOffset,
          outlineColor: Tokens.Accent({ value: 8 })
        }
      }
    }
  }
})
