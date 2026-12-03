import { Route } from "@effect/ui"
import { CallStacksRoute } from "../../feature/call-stacks/call-stacks.route.ts"
import { CommandsRoute } from "../../feature/commands/commands.route.ts"
import { DesignNotesRoute } from "../../feature/design-notes/design-notes.route.ts"
import { EventsRoute } from "../../feature/events/events.route.ts"
import { GetStartedRoute } from "../../feature/get-started/get-started.route.ts"
import { GlossaryRoute } from "../../feature/glossary/glossary.route.ts"
import { IntroductionRoute } from "../../feature/introduction/introduction.route.ts"
import { ModulesRoute } from "../../feature/modules/modules.route.ts"
import { ProjectionsRoute } from "../../feature/projections/projections.route.ts"
import { ReactionsRoute } from "../../feature/reactions/reactions.route.ts"
import { LookSearchSchema } from "../look/look.schema.ts"

export const AppRoute = Route.union({
  Introduction: IntroductionRoute,
  GetStarted: GetStartedRoute,
  Commands: CommandsRoute,
  Events: EventsRoute,
  Projections: ProjectionsRoute,
  Reactions: ReactionsRoute,
  Modules: ModulesRoute,
  CallStacks: CallStacksRoute,
  Glossary: GlossaryRoute,
  DesignNotes: DesignNotesRoute,
  NotFound: Route.make("/*", { search: LookSearchSchema.fields })
})
