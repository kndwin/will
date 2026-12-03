import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { projectionsPage } from "./projections.constant.ts"

export const ProjectionsPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "projections", projectionsPage)
