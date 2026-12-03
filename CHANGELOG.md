# Changelog

Each `v*` tag deploys the docs to [will.kndwin.dev](https://will.kndwin.dev). Releases are on [GitHub](https://github.com/kndwin/will/releases).

## Unreleased

- feat: `@will/core`, with `Event`, `Command`, `CommandHandler`, `Projection`, `Reaction`, `ReactionHandler` and `Module`, and `Will.layer`, which runs a command, its events and their projections in one transaction and records every call stack
- feat: `apps/example-base`, an invoices server and effect-ui client on Will, and `apps/example-warp`, the same module with its tables and log streamed by Warp
- feat: a todo module in `apps/example-base/server`, where completing the last todo closes its list and notifies everyone on it: a chain of reactions, where the durable ones end in a sent or a failed event
- feat: a `will-files` Reed rule with a file kind for each piece of a module
- docs: a logo, a README and a docs site laid out like Weft's, Warp's and Reed's, introducing commands, events, projections, reactions, modules and call stacks
- build: the tooling Weft, Warp and Reed share: Reed rules, oxlint, oxfmt, CI, the docs deploy and Renovate
