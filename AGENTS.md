# Will

Will is commands, events and reactions for Effect: event sourcing that stays strongly consistent.
It sits beside Weft, Warp, Reed and Plan, which share its tooling, conventions and docs layout.

## Layout

- `packages/core`: `@will/core`. `Event`, `Command` and `Reaction` declare a module, and
  `Will.layer({ commands, reactions })` runs it on a `SqlClient`, keeping its log in `will_commands`,
  `will_events` and `will_reactions`. Core ships no migration: those tables are a recipe, copied into a project by
  `will add table --with effect-sql|effect-qb|reylo --database sqlite|postgres` (`bin/will.ts`, `src/feature/add`,
  recipes in `registry/table/<tooling>-<database>`). The examples hold copies, in `src/platform/will/` or
  `reylo/schema.sql`; after changing a recipe, copy it again with `pnpm exec will add table … --force`, or
  `pnpm test:tools` fails. The Postgres test runs when `WILL_PG_URL` is set.
- `apps/example-base`: invoices on Will alone, on SQLite.
  - `shared`: the events, commands, reaction, errors and HTTP API (a `commands` group and a `queries` group). No
    migration: each server creates its tables with its own tooling, in `platform/migration/migration.make.ts` (an
    effect/sql `Migrator`, with effect-qb's `Query.createTable` over the `*.table.ts` in `server-qb`) or, in
    `server-reylo`, `reylo migrate` over `reylo/schema.sql`. Will's tables come from `will add table` in each.
  - `server-sql`, `server-qb`, `server-reylo`: the same command handlers, event handlers and `*.query.ts` reads, written
    with effect/sql, effect-qb and reylo. `server-sql` also has a todo module, run from its tests.
  - `client`: the effect-ui client. `WILL_API_URL` picks the server.
- `apps/example-warp/{server,client}`: the same module with Warp. The server has the `commands` group only; every read
  is a shape over the table the events project to, never over Will's own tables.
- `apps/docs`: the docs at https://will.kndwin.dev, built with Weft and `@effect/ui`.
- `tools/assets/logo.svg`: the logo, copied to `apps/docs/public/logo.svg` and drawn in `logo.view.ts`.
- `+reed/`: the rules this repo is checked with. `will-files` is Will's own: `x.event.make.ts`, `x.event.layer.live.ts`,
  `x.command.make.ts`, `x.command.layer.live.ts`, `x.query.ts`, `x.reaction.make.ts` and `x.reaction.layer.live.ts`. A `.make.ts` declares the
  class (the interface); a `.layer.live.ts` is the Layer that implements it.

Scripts run on Bun, installed as a dev dependency. Use pnpm (the version is pinned in `package.json`).

## The model

- A command kicks off events. Every event is tied back to a command.
- A reaction triggers off an event and returns new events. Durability is not part of the reaction: it
  goes on the handler's layer, piped through the reaction's own `durable`:
  `X.toLayer(handle).pipe(X.durable({ retry }))`, where `retry` is the `Schedule` a failed run is retried on. A
  handler's body is always a plain Effect: the runtime wraps it, so none imports `effect/workflow`.
- A reaction's `will_reactions` row is written as `pending` in the transaction that appends its event. A plain
  reaction then runs in one transaction: its handler's reads, the events it returns, their projections and `done`
  commit together, or it is marked `failed` and keeps nothing. A durable reaction's handler runs outside a transaction
  (`running`), and its events are appended in a second one. `Will.layer` picks up rows left `pending` or `running`
  when it is built and runs them, except a plain reaction left `running` by an older Will, which it records as failed.
  So Will's tables must exist first.
- Every transaction Will runs is serializable. SQLite is by having one writer. On Postgres (`pg`, `pglite`) Will
  begins it `ISOLATION LEVEL SERIALIZABLE` and runs it again on a serialization failure or deadlock, up to ten times,
  so a command handler or plain reaction handler can run more than once: it reads and decides, nothing else.
- An event, a command and a reaction are service classes (`Event.Service`, `Command.Service`, `Reaction.Service`), and a handler is a Layer for
  one (`X.toLayer(handle)`, `Layer.succeed(X, handle)`, or `Layer.effect` when it needs other services).
  `Will.layer` takes the classes and requires every handler, so a missing one is a type error. There is no `Module`
  value: a module is a folder. A handler may use the
  `SqlClient` and nothing else from context: what else it needs is taken when its layer is built.
- A module writes commands and events instead of a repository and a service.
- An event only projects to tables, in the transaction that appends it. That is why reads stay consistent. The
  projection is the event's handler, in `x.event.layer.live.ts`: `XEvent.toLayer(…)`. The handler is never passed the
  `SqlClient`: it takes it when its layer is built (`Effect.map(SqlClient.SqlClient, (sql) => (event) => …)`) or from
  context, and either way its statement runs in Will's transaction. `Will.layer` requires one for every event its
  commands and reactions can write. There is no `Projection` module and no `x.projection.ts`.
- Will only touches commands and events. A read is a `*.query.ts` over the tables or a Warp shape, never Will.
- After changing a `.sql` file or `reylo/schema.sql` in `server-reylo`, run
  `pnpm --filter @will/example-base-server-reylo generate` (after a schema change, `reylo migrate new <name>` first).

## Conventions

Conventions are Reed rules: one flat `+reed/<rule>/` folder each, holding `<rule>.rule.ts` (its description and
examples), a `*.rule-file-kind.ts` per file kind it introduces and a `*.rule-lint.ts` per lint. Shared rules come
from Reed's registry (`reed add <rule> --force` to update one); repo-only rules live next to them. `pnpm reed dev`
shows every rule, where it applies and what it finds. The ones you'll hit most:

- Files are named by kind: `x.pure.ts`, `x.pure.map.ts`, `x.schema.ts`, `x.constant.ts`, `x.make.ts`, `x.build.ts`,
  `x.component.ts`, `x.update.ts`, `x.view.ts`, `x.command.ts`. A file of no declared kind fails `reed check`.
- Pure files export functions only. Each takes one object parameter typed from a Schema in a `*.schema.ts`, and has a
  colocated test (`x.pure.ts` → `x.pure.test.ts`). A private helper in one is written the same way: one object
  parameter (its type may be inline) and a `get…`, `compose…`, `is…`, `has…`, `should…` or `mapXToY` name.
- No comments, no ternaries (use `Match` from `effect`), braces on every `if` and `for`.
- The file kind decides how its functions are named (`function-names`): `get…` in a `*.pure.ts`, `map…To…` in a
  `*.pure.map.ts`, `is…`/`has…` in a `*.pure.predicate.ts`.
- An error class ends in `Error`, its tag is its name, and it names one cause (`error-names`):
  `InvoiceTotalInvalidError`, not `InvoiceRejected { reason }`. The text a person reads is written where it is matched.
- A client Command propagates its typed error (`command-errors`): no `Effect.match` or `Effect.catch` in a
  `*.command.ts`. Drop the errors it can't have with `Effect.catchTags`, and use `Command.match` in the update.
- A view is built from Weft components (`weft-components`): no `style` attribute and no class name in a `*.view.ts`.
  A look that is missing is a new recipe in `platform/ui`.
- Tests are written as `// Arrange`, `// Act`, `// Assert`.

## Before you push

- `pnpm run ci` runs what CI runs: format check, lint (oxlint and `reed check`), typecheck, tests, rule tests and the
  build. `pnpm fmt` formats.
- Commits and PR titles follow Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, …). A pre-push hook and CI
  check them.
- Add a line to `## Unreleased` in `CHANGELOG.md` for anything a user would notice.

## Docs

The docs app is `apps/docs` (`pnpm docs`, at http://localhost:5180), laid out like the other four sites: the
introduction is `/`, and every other page is at `/<area>/<page>`. Guide comes first, split into Start, Concepts and
Tooling, and Reference comes last. Every page is also Markdown (`<page>.md`), with `llms.txt` and `llms-full.txt`.
When you move a page, add its old address to the redirects so the old link keeps working.

## Releasing

Set every package's `version`, then push a `v<version>` tag. The tag must match the versions, or the release fails.
It runs CI, deploys the docs to Cloudflare and creates the GitHub release.
