import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { designNotesPage } from "./design-notes.constant.ts"

export const DesignNotesPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "design-notes", designNotesPage)
