<p align="center">
  <img src="tools/assets/logo.svg" alt="" width="96" height="96" />
</p>

<h1 align="center">Will</h1>

<p align="center">
  Commands, events and reactions for Effect: event sourcing that stays strongly consistent.
  <br />
  <a href="https://will.kndwin.dev"><strong>Docs</strong></a> ·
  <a href="https://will.kndwin.dev/guide/get-started">Get started</a> ·
  <a href="https://will.kndwin.dev/guide/call-stacks">Call stacks</a>
</p>

Will is event sourcing for [Effect](https://effect.website) with two things around each event:

- a **command**, which kicks off events. Every event is tied back to the command that began it.
- a **reaction**, which triggers off an event and returns new events. It can be made durable: run once per
  event and retried on a schedule.

A module writes commands and events where it used to write a repository and a service. Events only project to tables,
so a command's events and the rows they write commit in one transaction: this is event sourcing, and a read after a
write still sees it.

Will owns the writes and nothing else. A read is a plain query over the tables, or a
[Warp](https://github.com/kndwin/warp) shape that streams them, and never goes through Will.

Will sits beside [Weft](https://github.com/kndwin/weft), a themeable design system;
[Warp](https://github.com/kndwin/warp), an Effect-native sync engine; [Reed](https://github.com/kndwin/reed),
conventions as code; and [Plan](https://plan.kndwin.dev), a language for specifying an app on them before it is built.

## Status

Will is early. `@will/core` is in `packages/core` and runs the two example apps, but it is not published yet and its
API can still change.

## How it fits

```ts
// a fact
export class InvoicePaidEvent extends Event.Service<InvoicePaidEvent>()("InvoicePaid", {
  payload: { invoiceId: Schema.String, amount: Schema.Number },
  key: (payload) => payload.invoiceId
}) {}

// a command: read the tables, decide, return events
export class PayInvoiceCommand extends Command.Service<PayInvoiceCommand>()("PayInvoice", {
  payload: { invoiceId: Schema.String },
  events: [InvoicePaidEvent],
  error: InvoiceNotOpenError
}) {}

// its handler projects it to tables: the only thing an event does, given as a Layer for the event
export const InvoicePaidEventHandler = InvoicePaidEvent.toLayer(
  Effect.map(
    SqlClient.SqlClient,
    (sql) =>
      ({ payload }) =>
        sql`UPDATE invoices SET status = 'paid' WHERE id = ${payload.invoiceId}`
  )
)

// a reaction: after an event, side effects, then new events
export class SendReceiptReaction extends Reaction.Service<SendReceiptReaction>()("SendReceipt", {
  on: InvoicePaidEvent,
  events: [ReceiptSentEvent]
}) {}

// a handler is a Layer for its event, command or reaction; this one is durable:
// run once per event, and retried on a schedule
export const SendReceiptReactionHandler = SendReceiptReaction.toLayer(sendReceipt).pipe(
  SendReceiptReaction.durable({ retry: Schedule.exponential("1 second").pipe(Schedule.upTo({ times: 3 })) })
)

// Will runs the commands and reactions it is given: a handler left out is a type error
export const WillLive = Will.layer({ commands: [PayInvoiceCommand], reactions: [SendReceiptReaction] }).pipe(
  Layer.provide([
    PayInvoiceCommandHandler,
    SendReceiptReactionHandler,
    InvoicePaidEventHandler,
    ReceiptSentEventHandler
  ])
)
```

Together they declare a call stack, and every recorded event carries the command it came from:

```text
PayInvoice                       command
└─ InvoicePaid                   event     → invoices
   └─ SendReceipt                reaction
      └─ ReceiptSent             event     → invoices
```

That is the point of the design. A feature becomes one tree to get right, with one small job at each node, so a
coding agent writes more correct code by writing the correct call stack. See
[Call stacks](https://will.kndwin.dev/guide/call-stacks).

## The pieces

| piece      | what it does                                                                   |
| :--------- | :----------------------------------------------------------------------------- |
| Event      | a fact, with a tag, a payload Schema and a key                                 |
| Command    | reads tables, decides, and returns events or fails                             |
| Projection | writes an event into tables, in the transaction that appends it                |
| Reaction   | runs after an event, does side effects, returns new events; optionally durable |

## Apps

| app                 | what it is                                                                                                                                                                                                                                                                                                              |
| :------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/docs`         | the docs at [will.kndwin.dev](https://will.kndwin.dev): effect-ui, styled with [weft](https://github.com/kndwin/weft)                                                                                                                                                                                                   |
| `apps/example-base` | invoices on Will alone. `shared` holds the events, commands and HTTP API; `server-sql`, `server-qb` and `server-reylo` write the same handlers and queries with effect/sql, [effect-qb](https://github.com/relsunkaev/effect-qb) and [reylo](https://reylo.dev); the effect-ui `client` shows each command's call stack |
| `apps/example-warp` | the same module with [Warp](https://github.com/kndwin/warp): the `server` takes commands and serves the invoices table as a shape, and the `client` reads it live                                                                                                                                                       |

## Develop

Scripts run on Bun, which is installed as a dev dependency.

```bash
pnpm install
pnpm docs            # the docs, at http://localhost:5180
pnpm --filter @will/example-base-server-sql dev     # the invoices API on effect/sql, at http://localhost:3100
pnpm --filter @will/example-base-server-qb dev      # on effect-qb, at http://localhost:3102
pnpm --filter @will/example-base-server-reylo dev   # on reylo, at http://localhost:3103
pnpm --filter @will/example-base-client dev         # the client, at http://localhost:5190 (WILL_API_URL picks the server)
pnpm --filter @will/example-warp-server dev         # the same on Warp, at http://localhost:3101
pnpm --filter @will/example-warp-client dev         # its client, at http://localhost:5191
pnpm reed dev        # browse the rules, where they apply and what they find
pnpm run ci          # format, lint, typecheck, tests, rule tests and build
```

- Conventions are [Reed](https://github.com/kndwin/reed) rules: one flat `+reed/<rule>/` folder each. `pnpm lint`
  runs the lints through oxlint (`ReedOxlint`) and `reed check`, and `pnpm test:rules` runs every rule's examples
  (`reed test`).
- The docs are laid out like Weft's, Warp's and Reed's: the introduction is `/`, and every other page is at
  `/<area>/<page>`. Guide comes first, split into Start, Concepts and Tooling, and Reference comes last.
- Commits and PR titles follow [Conventional Commits](https://www.conventionalcommits.org/), checked by a pre-push
  hook and in CI.
- To release, set every package's `version`, then push a `v<version>` tag; the release fails if they don't match.
  The tag runs CI and deploys the docs to Cloudflare with Alchemy. That needs the `CLOUDFLARE_API_TOKEN`
  and `CLOUDFLARE_ACCOUNT_ID` secrets, and the `kndwin.dev` zone in that account.
- Pushing a `v*` tag also creates the GitHub release.
- [Renovate](https://docs.renovatebot.com) opens grouped dependency updates on Mondays (`.github/renovate.json`).
- [AGENTS.md](AGENTS.md) sums up the layout and conventions for coding agents.
- [CHANGELOG.md](CHANGELOG.md) lists every release.

## License

[MIT](LICENSE)
