import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { getStartedPage } from "./get-started.constant.ts"

export const GetStartedPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "get-started", getStartedPage)
