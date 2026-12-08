import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { ServiceFileKind } from "./service.rule-file-kind.ts"
import { OnlyServicesLint } from "./only-services.rule-lint.ts"

export const ServiceFilesRule = Rule.make({
  id: "service-files",
  description: RuleDescription.make({
    title: "Service files",
    category: "Server",
    summary:
      "A `*.service.ts` holds runtime code with effects: a `Context.Service` and the layer that builds it. It is where Will talks to the database, owns fibers and holds state.",
    points: [
      "Every export is a `Context.Service` class, PascalCase (`function-names`), with an id of the form `@will/<package>/<Name>`. Nothing else is exported (`only-services`).",
      "The layer is a static member (`Shapes.layer`), not a separate export.",
      "Logic that can be pure (the move-in/move-out rule, compiling a filter) goes in a `*.pure.ts` and is called from here, so the service only wires effects together.",
      "A function that returns an Effect, Stream or Layer without being a service belongs in a `*.make.ts` (`make-files`)."
    ],
    examples: [
      RuleExample.make({
        file: "packages/x/src/feature/clock/clock.service.ts",
        code: `
          import { Context, Effect, Layer } from "effect"

          export class Clock extends Context.Service<Clock, { readonly now: Effect.Effect<number> }>()("@will/rules/Clock") {
            static readonly layer = Layer.succeed(Clock, Clock.of({ now: Effect.succeed(0) }))
          }
        `
      }),
      RuleExample.make({
        title: "a function next to the service",
        file: "packages/x/src/feature/clock/clock.service.ts",
        code: `
          import { Context, Effect } from "effect"

          export class Clock extends Context.Service<Clock, { readonly now: Effect.Effect<number> }>()("@will/rules/Clock") {}
          export const Now = Effect.succeed(0)
        `,
        flags: OnlyServicesLint
      })
    ]
  }),
  fileKinds: [ServiceFileKind],
  appliesTo: [ServiceFileKind],
  linting: [OnlyServicesLint]
})
