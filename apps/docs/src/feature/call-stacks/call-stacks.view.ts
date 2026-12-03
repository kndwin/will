import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { callStacksPage } from "./call-stacks.constant.ts"

export const CallStacksPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "call-stacks", callStacksPage)
