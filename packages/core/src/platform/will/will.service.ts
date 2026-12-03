import { Cause, Clock, Context, Effect, FiberSet, Layer, Option, Schema } from "effect"
import { SqlClient, SqlError } from "effect/sql"
import { Workflow, WorkflowEngine } from "effect/workflow"
import type * as Command from "../../feature/command/command.make.ts"
import type * as ReactionHandler from "../../feature/reaction/reaction-handler.make.ts"
import { getGraphIssues } from "../../feature/call-stack/call-stack.pure.ts"
import * as Module from "../module/module.make.ts"
import {
  AppendedEventSchema,
  WrittenEventSchema,
  CommandRowSchema,
  EventRowSchema,
  ReactionRowSchema,
  UnknownCommand
} from "./will.schema.ts"

const DurableEventsSchema = Schema.Array(Schema.Struct({ _tag: Schema.String, payload: Schema.Unknown }))

export class Will extends Context.Service<
  Will,
  {
    readonly dispatch: <C extends Command.Any>(
      command: C,
      payload: C["payload"]["Type"]
    ) => Effect.Effect<
      { readonly commandId: string; readonly events: ReadonlyArray<{ readonly id: string; readonly tag: string }> },
      C["error"]["Type"] | UnknownCommand
    >
    readonly idle: Effect.Effect<void>
    readonly log: Effect.Effect<{
      readonly commands: ReadonlyArray<typeof CommandRowSchema.Type>
      readonly events: ReadonlyArray<typeof EventRowSchema.Type>
      readonly reactions: ReadonlyArray<typeof ReactionRowSchema.Type>
    }>
  }
>()("@will/core/Will") {
  static readonly layer = <const Modules extends ReadonlyArray<Module.Module<any>>>(
    modules: Modules
  ): Layer.Layer<
    Will,
    never,
    | SqlClient.SqlClient
    | Exclude<Module.Services<Modules[number]>, WorkflowEngine.WorkflowInstance | WorkflowEngine.WorkflowEngine>
  > =>
    Layer.effect(Will)(
      Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient
        const context = yield* Effect.context<any>()
        const engine = yield* Effect.serviceOption(WorkflowEngine.WorkflowEngine)
        const fibers = yield* FiberSet.make()
        const state = { count: 0 }

        const commands = new Map(modules.flatMap((module) => module.commands.map((h) => [h.command.tag, h] as const)))
        const reactions = modules.flatMap((module) => module.reactions)
        const projections = modules.flatMap((module) =>
          module.projections.map((projection) => ({ projection, handlers: projection.handlers(sql) }))
        )

        const nextId = (prefix: string) =>
          Effect.map(Clock.currentTimeMillis, (millis) => {
            state.count += 1
            const time = millis.toString(36).padStart(9, "0")
            const count = (state.count % 1679616).toString(36).padStart(4, "0")
            const random = Math.floor(Math.random() * 1679616)
              .toString(36)
              .padStart(4, "0")
            return `${prefix}_${time}${count}${random}`
          })

        const getSchema = (groups: ReadonlyArray<{ readonly events: Record<string, any> }>, tag: string) =>
          groups.flatMap((group) => {
            if (Object.hasOwn(group.events, tag)) {
              return [group.events[tag]]
            }
            return []
          })[0]

        const append = (
          group: { readonly events: Record<string, any> },
          written: typeof WrittenEventSchema.Type,
          commandId: string,
          reactionId: string | null
        ) =>
          Effect.gen(function* () {
            const event = getSchema([group], written._tag)
            if (event === undefined) {
              return yield* Effect.die(new Error(`${written._tag} is not an event this handler declared`))
            }
            const id = yield* nextId("evt")
            const createdAt = yield* Clock.currentTimeMillis
            const encoded = yield* Schema.encodeUnknownEffect(event.payload as Schema.Codec<unknown>)(written.payload)
            yield* sql`
              INSERT INTO will_events (id, tag, "primaryKey", payload, "commandId", "reactionId", "createdAt")
              VALUES (${id}, ${written._tag}, ${event.primaryKey(written.payload)}, ${JSON.stringify(encoded)},
                ${commandId}, ${reactionId}, ${createdAt})`
            const projected = { id, commandId, payload: written.payload }
            for (const { projection, handlers } of projections) {
              const handler = handlers[written._tag]
              if (handler !== undefined && Object.hasOwn(projection.events.events, written._tag)) {
                yield* handler(projected)
              }
            }
            return {
              id,
              tag: written._tag,
              commandId,
              payload: written.payload
            } satisfies typeof AppendedEventSchema.Type
          })

        const finish = (reactionId: string, exit: { readonly status: string; readonly error: string | null }) =>
          sql`UPDATE will_reactions SET status = ${exit.status}, error = ${exit.error} WHERE id = ${reactionId}`

        const workflows = new Map<string, Workflow.Any>()

        const runHandler = (handler: ReactionHandler.Any, cause: typeof AppendedEventSchema.Type) =>
          handler.handle({
            cause: { id: cause.id, commandId: cause.commandId, tag: cause.tag, payload: cause.payload },
            event: (tag, payload) => ({ _tag: tag, payload })
          })

        const execute = (handler: ReactionHandler.Any, cause: typeof AppendedEventSchema.Type) => {
          const workflow = workflows.get(handler.reaction.tag)
          if (workflow === undefined || Option.isNone(engine)) {
            return runHandler(handler, cause)
          }
          return (
            (workflow as any).execute({ eventId: cause.id }) as Effect.Effect<
              ReadonlyArray<typeof WrittenEventSchema.Type>
            >
          ).pipe(
            Effect.provideService(WorkflowEngine.WorkflowEngine, engine.value),
            Effect.flatMap((events) =>
              Effect.forEach(events, (event) =>
                Effect.map(
                  Schema.decodeUnknownEffect(
                    getSchema([handler.reaction.events], event._tag).payload as Schema.Codec<unknown>
                  )(event.payload),
                  (payload) => ({ _tag: event._tag, payload })
                )
              )
            )
          )
        }

        const react = (handler: ReactionHandler.Any, cause: typeof AppendedEventSchema.Type): Effect.Effect<void> =>
          Effect.gen(function* () {
            const reactionId = yield* nextId("rxn")
            const createdAt = yield* Clock.currentTimeMillis
            yield* sql`
              INSERT INTO will_reactions (id, tag, "eventId", "commandId", status, error, "createdAt")
              VALUES (${reactionId}, ${handler.reaction.tag}, ${cause.id}, ${cause.commandId}, 'running', NULL,
                ${createdAt})`
            const exit = yield* Effect.exit(Effect.provideContext(execute(handler, cause), context))
            if (exit._tag === "Failure") {
              yield* finish(reactionId, { status: "failed", error: Cause.pretty(exit.cause) })
              return
            }
            const appended = yield* sql.withTransaction(
              Effect.gen(function* () {
                const records = yield* Effect.forEach(exit.value, (written) =>
                  append(handler.reaction.events, written, cause.commandId, reactionId)
                )
                yield* finish(reactionId, { status: "done", error: null })
                return records
              })
            )
            yield* fanOut(appended)
          }).pipe(Effect.orDie)

        const fanOut = (appended: ReadonlyArray<typeof AppendedEventSchema.Type>): Effect.Effect<void> =>
          Effect.forEach(
            appended.flatMap((record) =>
              reactions
                .filter(
                  (handler) =>
                    handler.reaction.onTag === record.tag && Object.hasOwn(handler.reaction.on.events, record.tag)
                )
                .map((handler) => FiberSet.run(fibers, react(handler, record)))
            ),
            (run) => run,
            { discard: true }
          )

        const loadCause = (eventId: string, handler: ReactionHandler.Any) =>
          Effect.gen(function* () {
            const rows = yield* sql`SELECT * FROM will_events WHERE id = ${eventId}`
            const row = yield* Schema.decodeUnknownEffect(EventRowSchema)(rows[0])
            const event = getSchema([handler.reaction.on], row.tag)
            const payload = yield* Schema.decodeUnknownEffect(event.payload as Schema.Codec<unknown>)(
              JSON.parse(row.payload)
            )
            return {
              id: row.id,
              tag: row.tag,
              commandId: row.commandId,
              payload
            } satisfies typeof AppendedEventSchema.Type
          }).pipe(Effect.orDie)

        const graphs = modules.map((module) => Module.makeGraph(module))
        const issues = getGraphIssues({
          graph: {
            name: graphs.map((graph) => graph.name).join(", "),
            commands: graphs.flatMap((graph) => graph.commands),
            reactions: graphs.flatMap((graph) => graph.reactions),
            projected: graphs.flatMap((graph) => graph.projected)
          }
        })
        if (issues.length > 0) {
          return yield* Effect.die(new Error(issues.map((issue) => issue.message).join("\n")))
        }

        if (Option.isNone(engine) && reactions.some((item) => item.reaction.durable)) {
          return yield* Effect.die(new Error("A durable reaction needs a WorkflowEngine: provide one to Will.layer"))
        }

        if (Option.isSome(engine)) {
          for (const handler of reactions.filter((item) => item.reaction.durable)) {
            const workflow = Workflow.make(`will/${handler.reaction.tag}`, {
              payload: { eventId: Schema.String },
              idempotencyKey: (payload) => payload.eventId,
              success: DurableEventsSchema
            })
            workflows.set(handler.reaction.tag, workflow)
            yield* engine.value.register(workflow, (payload) =>
              Effect.gen(function* () {
                const cause = yield* loadCause(payload.eventId, handler)
                const events = yield* Effect.orDie(runHandler(handler, cause))
                return yield* Effect.forEach(events, (event) =>
                  Effect.map(
                    Schema.encodeUnknownEffect(
                      getSchema([handler.reaction.events], event._tag).payload as Schema.Codec<unknown>
                    )(event.payload),
                    (payload) => ({ _tag: event._tag, payload })
                  )
                ).pipe(Effect.orDie)
              }).pipe(Effect.provideContext(context))
            )
          }
        }

        const decodeRows = <S extends Schema.Top>(schema: S, rows: ReadonlyArray<unknown>) =>
          Schema.decodeUnknownEffect(Schema.Array(schema) as unknown as Schema.Codec<ReadonlyArray<S["Type"]>>)(rows)

        return Will.of({
          dispatch: (command, payload) =>
            Effect.gen(function* () {
              const handler = commands.get(command.tag)
              if (handler === undefined) {
                return yield* new UnknownCommand({ tag: command.tag })
              }
              const commandId = yield* nextId("cmd")
              const createdAt = yield* Clock.currentTimeMillis
              const appended = yield* sql
                .withTransaction(
                  Effect.gen(function* () {
                    const written = yield* Effect.provideContext(
                      handler.handle({ payload, event: (tag, value) => ({ _tag: tag, payload: value }) }),
                      context
                    )
                    const encoded = yield* Effect.orDie(
                      Schema.encodeUnknownEffect(command.payload as Schema.Codec<unknown>)(payload)
                    )
                    yield* Effect.orDie(sql`
                    INSERT INTO will_commands (id, tag, payload, "createdAt")
                    VALUES (${commandId}, ${command.tag}, ${JSON.stringify(encoded)}, ${createdAt})`)
                    return yield* Effect.orDie(
                      Effect.forEach(written, (event) => append(handler.command.events, event, commandId, null))
                    )
                  })
                )
                .pipe(Effect.catchIf(SqlError.isSqlError, (error) => Effect.die(error))) as Effect.Effect<
                ReadonlyArray<typeof AppendedEventSchema.Type>,
                unknown
              >
              yield* fanOut(appended)
              return { commandId, events: appended.map((record) => ({ id: record.id, tag: record.tag })) }
            }) as Effect.Effect<any, any>,
          idle: FiberSet.awaitEmpty(fibers),
          log: Effect.gen(function* () {
            const commandRows = yield* sql`SELECT * FROM will_commands ORDER BY id`
            const eventRows = yield* sql`SELECT * FROM will_events ORDER BY id`
            const reactionRows = yield* sql`SELECT * FROM will_reactions ORDER BY id`
            return {
              commands: yield* decodeRows(CommandRowSchema, commandRows),
              events: yield* decodeRows(EventRowSchema, eventRows),
              reactions: yield* decodeRows(ReactionRowSchema, reactionRows)
            }
          }).pipe(Effect.orDie)
        })
      })
    ) as any
}
