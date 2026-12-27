# Changelog

Each `v*` tag deploys the docs to [will.kndwin.dev](https://will.kndwin.dev). Releases are on [GitHub](https://github.com/kndwin/will/releases).

## Unreleased

- docs: every site in the family is listed under Related, and the introduction says how Will is used with [Plan](https://plan.kndwin.dev).
- fix: text on the docs keeps its size on phones; iOS was enlarging some lines and not others.
- feat: a command field that is `Schema.Redacted(…)` is written to `will_commands` as `<redacted>`, so a password
  a handler checks is never kept in the log.
- feat: `@will/core/scenario`, a `Scenario` service for tests: `given`, `run`, `when` (what a command wrote, what its
  reactions wrote, which failed), `rows`, `like(Event, fields)`, `assertWrote`, `assertReacted` and `assertRows`.
- feat: `Will.durableRetry(schedule, { reactions })` is a layer that replaces the retry schedule of every durable
  reaction, or of the ones listed, so a test need not wait out a production schedule.
- feat: `will.append(events, { react })` writes events without a command handler, with their projections, in one
  transaction under a `will.append` command. No reaction runs unless `react` is true. An event no command or reaction
  declares fails with `UnknownEventError`.
- feat!: on Postgres, Will runs every transaction as serializable, and runs it again when Postgres aborts it for a serialization failure or deadlock, up to ten times. Two commands that read before either writes can no longer both commit, and nor can a command and a plain reaction. A command handler or plain reaction handler can now run more than once for one dispatch, so it should have no side effects.
- feat!: a plain reaction runs in one transaction: what its handler reads, the events it returns, their projections and its `done` commit together, so no command can commit between its read and its write. A plain reaction that fails writes nothing. Durable reactions are unchanged.
- chore!: Will files are named `.make.ts` for a declaration and `.layer.live.ts` for the Layer that implements it: `x.event.make.ts`, `x.command.make.ts`, `x.reaction.make.ts`, `x.event.layer.live.ts`, `x.command.layer.live.ts` and `x.reaction.layer.live.ts` replace `x.event.ts`, `x.command.ts`, `x.reaction.ts` and `x.…-handler.ts`. A client's effect-ui Commands stay in `x.command.ts`.
- chore: `pure-files` now also checks private helpers: every top-level function in a pure file takes one object parameter (`object-input`) and is named `get…`, `compose…`, `is…`, `has…`, `should…` or `mapXToY` (`helper-names`). The helpers in the docs, `@will/core`'s call stack and the commit lint are rewritten to match.
- chore: a `weft-components` rule keeps `style` attributes and class names out of `*.view.ts`. The docs and example views are rebuilt on Weft components (`Waterfall`, `Demo…`, `Content…`, `Hero`, new `Text` and `CodeBlock` options), and the demo's CSS is gone from `index.html`.
- feat: the introduction demo shows its requests as a waterfall: a header row with a time axis, one flat row per command, event and reaction, bars on one shared axis and a mark for now.

- feat!: an event is declared like a command and a reaction: `class InvoicePaidEvent extends
  Event.Service<InvoicePaidEvent>()("InvoicePaid", { payload, key })`. Its projection is its handler, a Layer in
  `x.event-handler.ts`: `InvoicePaidEvent.toLayer((event) => …)`. The handler is not passed `sql`: it takes the
  `SqlClient` when its layer is built, or from context, and runs in the command's transaction either way.
  `Will.layer` requires one for every event its commands and reactions can write, so a missing one is a type error.
  `Projection` and the `x.projection.ts` file kind are gone.
- feat!: `Module` is gone. `Will.layer({ commands, reactions })` takes the classes directly, and `Will.makeGraph` takes
  the same lists. The `x.module.ts` file kind is removed.
- feat: `getEventStack` reads the call stack that follows from one event. The docs show the stacks of each command and
  event on Commands, Events, Get started and Call stacks.
- feat: the docs' introduction has a demo you can press: pay an invoice, pay it twice, or make the mailer bounce or go
  down, and watch the call stack and the table change. The docs' invoice example now chains reactions: a receipt is
  sent or fails, and each outcome sets off a further reaction.
- feat: `@will/core`, with `Event`, `Command`, `CommandHandler`, `Projection`, `Reaction`, `ReactionHandler` and `Module`, and `Will.layer`, which runs a command, its events and their projections in one transaction and records every call stack
- feat: `apps/example-base`, invoices on Will with three servers that write the same module with effect/sql, effect-qb and reylo, and an effect-ui client
- feat: `apps/example-warp`, the same module where the server only takes commands and every read is a Warp shape over the projected table, not over Will's own tables
- feat: reads stay outside Will: each base server has a `*.query.ts` over the tables, and the HTTP API is split into a `commands` and a `queries` group
- feat: a projection's handler may use the `SqlClient` from context, so it can be written with a query builder
- feat: a todo module in `apps/example-base/server-sql`, where completing the last todo closes its list and notifies everyone on it: a chain of reactions, where the durable ones end in a sent or a failed event
- feat: a `command-errors` Reed rule: a client Command propagates its typed error, names the ones it drops with `Effect.catchTags`, and is matched where it is issued
- feat: a command and a reaction are service classes (`Command.Service`, `Reaction.Service`) and a handler is a Layer for one, so a module lists declarations only and a missing handler is a type error on `Will.layer`; `CommandHandler` and `ReactionHandler` are gone
- feat: durability is a pipe on the reaction's handler layer, not a field on the reaction: `SendReceiptReaction.toLayer(handle).pipe(SendReceiptReaction.durable({ retry }))`, where `retry` is the `Schedule` a failed run is retried on
- feat: an `error-names` Reed rule: every error class ends in `Error`, has its name as its tag and names one cause, so `InvoiceRejected { reason }` became `InvoiceCustomerMissingError`, `InvoiceTotalInvalidError` and `InvoiceAlreadyExistsError`
- feat: `will add table --with effect-sql|effect-qb|reylo --database sqlite|postgres` copies the recipe for Will's own tables into your project; `@will/core` no longer exports a migration
- feat: a durable reaction's handler is a plain Effect: the runtime wraps it, so handlers no longer use `Activity`
- feat: each base server creates its tables with its own tooling: an effect/sql `Migrator`, effect-qb's `Query.createTable`, and reylo migrations
- feat: a `will-files` Reed rule with a file kind for each piece of a module, and `table-files` for effect-qb tables
- docs: a logo, a README and a docs site laid out like Weft's, Warp's and Reed's, introducing commands, events, projections, reactions, modules and call stacks
- build: the tooling Weft, Warp and Reed share: Reed rules, oxlint, oxfmt, CI, the docs deploy and Renovate
- feat: reactions survive a restart: a reaction's row is written as `pending` in its event's transaction, and `Will.layer` picks up every row left `pending` or `running` when it is built
- feat: the invoice example's receipt fails one time in five and records it as a `ReceiptFailed` event
