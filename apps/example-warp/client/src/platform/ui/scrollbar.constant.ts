import * as TokenColor from "@weft/design-system/TokenColor"
import * as Web from "@weft/engine-html-css/Web"
import * as Tokens from "./tokens.ts"

export const themedScrollbar = {
  scrollbarWidth: Web.ScrollbarWidth.Thin,
  scrollbarColor: Web.ScrollbarColor({
    thumb: Tokens.Gray({ value: 7 }),
    track: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 1 }), percent: 0 })
  })
} as const
