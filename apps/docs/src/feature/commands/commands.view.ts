import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { commandsPage } from "./commands.constant.ts"

export const CommandsPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "commands", commandsPage)
