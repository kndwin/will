import { callStacksPage } from "../../feature/call-stacks/call-stacks.constant.ts"
import { commandsPage } from "../../feature/commands/commands.constant.ts"
import { designNotesPage } from "../../feature/design-notes/design-notes.constant.ts"
import { eventsPage } from "../../feature/events/events.constant.ts"
import { getStartedPage } from "../../feature/get-started/get-started.constant.ts"
import { glossaryPage } from "../../feature/glossary/glossary.constant.ts"
import { introductionPage } from "../../feature/introduction/introduction.constant.ts"
import { modulesPage } from "../../feature/modules/modules.constant.ts"
import { projectionsPage } from "../../feature/projections/projections.constant.ts"
import { reactionsPage } from "../../feature/reactions/reactions.constant.ts"
import { AppRoute } from "./app.route.ts"
import type { GetPagesInputSchema } from "./app.schema.ts"

export const getPages = ({ search }: typeof GetPagesInputSchema.Type) => [
  {
    area: "Guide",
    group: "Start",
    tag: "Introduction",
    title: "Introduction",
    route: AppRoute.Introduction({ search }),
    content: introductionPage
  },
  {
    area: "Guide",
    group: "Start",
    tag: "GetStarted",
    title: "Get started",
    route: AppRoute.GetStarted({ search }),
    content: getStartedPage
  },
  {
    area: "Guide",
    group: "Concepts",
    tag: "Commands",
    title: "Commands",
    route: AppRoute.Commands({ search }),
    content: commandsPage
  },
  {
    area: "Guide",
    group: "Concepts",
    tag: "Events",
    title: "Events",
    route: AppRoute.Events({ search }),
    content: eventsPage
  },
  {
    area: "Guide",
    group: "Concepts",
    tag: "Projections",
    title: "Projections",
    route: AppRoute.Projections({ search }),
    content: projectionsPage
  },
  {
    area: "Guide",
    group: "Concepts",
    tag: "Reactions",
    title: "Reactions",
    route: AppRoute.Reactions({ search }),
    content: reactionsPage
  },
  {
    area: "Guide",
    group: "Concepts",
    tag: "Modules",
    title: "Modules",
    route: AppRoute.Modules({ search }),
    content: modulesPage
  },
  {
    area: "Guide",
    group: "Tooling",
    tag: "CallStacks",
    title: "Call stacks",
    route: AppRoute.CallStacks({ search }),
    content: callStacksPage
  },
  {
    area: "Reference",
    group: "Reference",
    tag: "Glossary",
    title: "Glossary",
    route: AppRoute.Glossary({ search }),
    content: glossaryPage
  },
  {
    area: "Reference",
    group: "Reference",
    tag: "DesignNotes",
    title: "Design notes",
    route: AppRoute.DesignNotes({ search }),
    content: designNotesPage
  }
]
