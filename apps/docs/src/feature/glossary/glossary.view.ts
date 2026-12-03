import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { glossaryPage } from "./glossary.constant.ts"

export const GlossaryPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "glossary", glossaryPage)
