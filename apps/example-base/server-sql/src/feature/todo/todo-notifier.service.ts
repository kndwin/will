import { Context, Effect, Layer } from "effect"
import { NotificationUndeliverableError } from "./todo.schema.ts"

export class TodoNotifier extends Context.Service<
  TodoNotifier,
  {
    readonly send: (message: {
      readonly recipient: string
      readonly text: string
    }) => Effect.Effect<void, NotificationUndeliverableError>
  }
>()("@will/example-base-server-sql/TodoNotifier") {
  static readonly layer = (options: { readonly unreachable: ReadonlyArray<string> }) =>
    Layer.succeed(
      TodoNotifier,
      TodoNotifier.of({
        send: ({ recipient, text }) =>
          Effect.gen(function* () {
            if (options.unreachable.includes(recipient)) {
              return yield* new NotificationUndeliverableError({ recipient, reason: `${recipient} can't be reached.` })
            }
            yield* Effect.logInfo(`To ${recipient}: ${text}`)
          })
      })
    )
}
