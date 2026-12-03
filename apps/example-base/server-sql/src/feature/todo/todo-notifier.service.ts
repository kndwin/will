import { Context, Effect, Layer } from "effect"
import { NotificationUndeliverable } from "./todo.schema.ts"

export class TodoNotifier extends Context.Service<
  TodoNotifier,
  {
    readonly send: (message: {
      readonly recipient: string
      readonly text: string
    }) => Effect.Effect<void, NotificationUndeliverable>
  }
>()("@will/example-base-server-sql/TodoNotifier") {
  static readonly layer = (options: { readonly unreachable: ReadonlyArray<string> }) =>
    Layer.succeed(
      TodoNotifier,
      TodoNotifier.of({
        send: ({ recipient, text }) =>
          Effect.gen(function* () {
            if (options.unreachable.includes(recipient)) {
              return yield* new NotificationUndeliverable({ recipient, reason: `${recipient} can't be reached.` })
            }
            yield* Effect.logInfo(`To ${recipient}: ${text}`)
          })
      })
    )
}
