import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { reactionsPage } from "./reactions.constant.ts"

export const ReactionsPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "reactions", reactionsPage)
