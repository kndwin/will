import * as Element from "@weft/engine-html-css/Element"
import {
  LayoutContentWebRecipe,
  LayoutFooterWebRecipe,
  LayoutHeaderWebRecipe,
  LayoutPanelWebRecipe,
  LayoutSlotWebRecipe,
  LayoutWebRecipe
} from "./layout.component.recipe.web.ts"

export const Layout = Element.make(LayoutWebRecipe)
export const LayoutHeader = Element.make(LayoutHeaderWebRecipe)
export const LayoutPanel = Element.make(LayoutPanelWebRecipe)
export const LayoutContent = Element.make(LayoutContentWebRecipe)
export const LayoutFooter = Element.make(LayoutFooterWebRecipe)
export const LayoutSlot = Element.make(LayoutSlotWebRecipe)
