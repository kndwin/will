import * as Element from "@weft/engine-html-css/Element"
import {
  DemoCardBodyWebRecipe,
  DemoCardFootWebRecipe,
  DemoCardHeadWebRecipe,
  DemoCardWebRecipe,
  DemoFieldWebRecipe,
  DemoFillWebRecipe,
  DemoFrameWebRecipe,
  DemoItemWebRecipe,
  DemoListWebRecipe,
  DemoPaneWebRecipe,
  DemoRecordWebRecipe,
  DemoSplitWebRecipe
} from "./demo.component.recipe.web.ts"

export const DemoFrame = Element.make(DemoFrameWebRecipe)
export const DemoSplit = Element.make(DemoSplitWebRecipe)
export const DemoPane = Element.make(DemoPaneWebRecipe)
export const DemoCard = Element.make(DemoCardWebRecipe)
export const DemoCardHead = Element.make(DemoCardHeadWebRecipe)
export const DemoCardBody = Element.make(DemoCardBodyWebRecipe)
export const DemoCardFoot = Element.make(DemoCardFootWebRecipe)
export const DemoItem = Element.make(DemoItemWebRecipe)
export const DemoFill = Element.make(DemoFillWebRecipe)
export const DemoList = Element.make(DemoListWebRecipe)
export const DemoRecord = Element.make(DemoRecordWebRecipe)
export const DemoField = Element.make(DemoFieldWebRecipe)
