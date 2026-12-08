import * as Element from "@weft/engine-html-css/Element"
import {
  ContentCellWebRecipe,
  ContentColumnWebRecipe,
  ContentEntryWebRecipe,
  ContentScrollWebRecipe,
  ContentTableWebRecipe,
  HeroWebRecipe
} from "./content.component.recipe.web.ts"

export const ContentColumn = Element.make(ContentColumnWebRecipe)
export const ContentScroll = Element.make(ContentScrollWebRecipe)
export const ContentTable = Element.make(ContentTableWebRecipe)
export const ContentCell = Element.make(ContentCellWebRecipe)
export const ContentEntry = Element.make(ContentEntryWebRecipe)
export const Hero = Element.make(HeroWebRecipe)
