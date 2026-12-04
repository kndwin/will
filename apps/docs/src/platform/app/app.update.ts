import { Command, Router } from "@effect/ui"
import { Match } from "effect"
import { getMode, getOtherMode } from "../look/look.pure.ts"
import { ClearCopiedPageCommand, CopyPageCommand } from "./app.command.ts"
import type { AppDef } from "./app.component.ts"
import { getPageMarkdown } from "../markdown/markdown.pure.ts"
import { AppRoute } from "./app.route.ts"
import { AppMessageSchema } from "./app.schema.ts"

export const update = (def: typeof AppDef) =>
  def.update({
    ChangedRoute: ($, { route }) => $.evolve({ route, menu: false }),
    ChangedSystemMode: ($, { mode }) => $.evolve({ system: mode }),
    PressedMenu: ($) => $.evolve({ menu: !$.model.menu }),
    PressedCopyPage: ($) =>
      Match.value(getPageMarkdown({ route: $.model.route })).pipe(
        Match.when(undefined, () => $.model),
        Match.orElse((text) =>
          $.run(
            CopyPageCommand.make({ text }).pipe(
              Command.match({
                onSuccess: () => AppMessageSchema.CopiedPage(),
                onFailure: () => AppMessageSchema.CopyPageFailed()
              })
            )
          )
        )
      ),
    CopiedPage: ($) => $.evolve({ copied: true }).run(ClearCopiedPageCommand.make({})),
    CopyPageFailed: ($) => $.model,
    ClearedCopiedPage: ($) => $.evolve({ copied: false }),
    PressedMode: ($) => {
      const next = getOtherMode({ mode: getMode({ chosen: $.model.route.search.mode, system: $.model.system }) })
      return $.run(
        Router.patchSearch(AppRoute, $.model.route, {
          mode: Match.value(next === $.model.system).pipe(
            Match.when(true, () => undefined),
            Match.orElse(() => next)
          )
        }).pipe(Command.asNoop)
      )
    }
  })
