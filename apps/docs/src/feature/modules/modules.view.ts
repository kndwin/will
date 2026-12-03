import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { modulesPage } from "./modules.constant.ts"

export const ModulesPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "modules", modulesPage)
