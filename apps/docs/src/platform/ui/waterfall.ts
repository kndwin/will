import type * as Recipe from "@weft/design-system/Recipe"
import type { Html } from "@effect/ui/html"
import * as Element from "@weft/engine-html-css/Element"
import {
  WaterfallBarWebRecipe,
  WaterfallCellWebRecipe,
  WaterfallGroupWebRecipe,
  WaterfallMarkWebRecipe,
  WaterfallRowWebRecipe,
  WaterfallTickWebRecipe,
  WaterfallTrackWebRecipe,
  WaterfallWebRecipe
} from "./waterfall.component.recipe.web.ts"

const BarElement = Element.make(WaterfallBarWebRecipe)
const MarkElement = Element.make(WaterfallMarkWebRecipe)
const TickElement = Element.make(WaterfallTickWebRecipe)

const place = (start: number, size: number) => `--waterfall-start: ${start}%; --waterfall-size: ${size}%;`

export const Waterfall = Element.make(WaterfallWebRecipe)
export const WaterfallRow = Element.make(WaterfallRowWebRecipe)
export const WaterfallGroup = Element.make(WaterfallGroupWebRecipe)
export const WaterfallCell = Element.make(WaterfallCellWebRecipe)
export const WaterfallTrack = Element.make(WaterfallTrackWebRecipe)

export const WaterfallBar = <Msg>(
  h: Html.H<Msg>,
  options: Recipe.Props<typeof WaterfallBarWebRecipe> & { readonly start: number; readonly size: number }
) => BarElement(h.span, { tone: options.tone }).attr("style", place(options.start, options.size)).children()

export const WaterfallMark = <Msg>(h: Html.H<Msg>, options: { readonly start: number }) =>
  MarkElement(h.span).attr("style", place(options.start, 0)).children()

export const WaterfallTick = <Msg>(h: Html.H<Msg>, options: { readonly start: number; readonly label: string }) =>
  TickElement(h.span).attr("style", place(options.start, 0)).children(options.label)
