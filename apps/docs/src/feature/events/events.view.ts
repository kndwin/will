import type { Html } from "@effect/ui/html"
import { ContentPage } from "../../platform/content/content.view.ts"
import { eventsPage } from "./events.constant.ts"

export const EventsPage = <Msg>(h: Html.H<Msg>) => ContentPage(h, "events", eventsPage)
