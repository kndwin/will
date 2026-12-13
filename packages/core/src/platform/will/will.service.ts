import { Cause, Clock, Context, Effect, FiberSet, Layer, Option, Random, Schema } from "effect"
import { SqlClient, SqlError } from "effect/sql"
import { Activity, Workflow, WorkflowEngine } from "effect/workflow"
import type * as Command from "../../feature/command/command.make.ts"
import type * as Event from "../event/event.make.ts"
import * as Reaction from "../../feature/reaction/reaction.make.ts"
import { getGraphIssues } from "../../feature/call-stack/call-stack.pure.ts"
import { getLoggedPayload } from "../../feature/redact/redact.pure.ts"
import {
  AppendedEventSchema,
  WrittenEventSchema,
  CommandRowSchema,
  EventRowSchema,
  ReactionRowSchema,
  UnknownCommandError,
  UnknownEventError
} from "./will.schema.ts"

interface BoundCommand {
  readonly command: Command.Any
  readonly handle: (input: {
    readonly payload: unknown
  }) => Effect.Effect<ReadonlyArray<typeof WrittenEventSchema.Type>, unknown, SqlClient.SqlClient>
}

interface BoundReaction {
  readonly reaction: Reaction.Any
  readonly durable: Reaction.Durable | undefined
  readonly handle: (input: {
    readonly cause: Reaction.CauseEvent<string, unknown>
  }) => Effect.Effect<ReadonlyArray<typeof WrittenEventSchema.Type>, unknown, SqlClient.SqlClient>
}

interface Job {
  readonly reactionId: string
  readonly handler: BoundReaction
  readonly cause: typeof AppendedEventSchema.Type
}

const serializableDrivers = new Set(["pg", "pglite"])

const conflictTimes = 10

const serializable = "BEGIN ISOLATION LEVEL SERIALIZABLE"

const getReasonValue = (reason: Cause.Reason<unknown>): unknown => {
  if (Cause.isFailReason(reason)) {
    return reason.error
  }
  if (Cause.isDieReason(reason)) {
    return reason.defect
  }
  return undefined
}

const isConflict = (cause: Cause.Cause<unknown>): boolean =>
  cause.reasons.some((reason) => {
    const value = getReasonValue(reason)
    return (
      SqlError.isSqlError(value) &&
      (value.reason._tag === "SerializationError" || value.reason._tag === "DeadlockError")
    )
  })

const DurableEventsSchema = Schema.Array(Schema.Struct({ _tag: Schema.String, payload: Schema.Unknown }))

export class Will extends Context.Service<
  Will,
  {
    readonly dispatch: <C extends Command.Any>(
      command: C,
      payload: C["payload"]["Type"]
    ) => Effect.Effect<
      { readonly commandId: string; readonly events: ReadonlyArray<{ readonly id: string; readonly tag: string }> },
      C["error"]["Type"] | UnknownCommandError
    >
    readonly append: (
      events: ReadonlyArray<Event.Written<string, unknown>>,
      options?: { readonly react?: boolean | undefined }
    ) => Effect.Effect<
      { readonly commandId: string; readonly events: ReadonlyArray<{ readonly id: string; readonly tag: string }> },
      UnknownEventError
    >
    readonly idle: Effect.Effect<void>
    readonly log: Effect.Effect<{
      readonly commands: ReadonlyArray<typeof CommandRowSchema.Type>
      readonly events: ReadonlyArray<typeof EventRowSchema.Type>
      readonly reactions: ReadonlyArray<typeof ReactionRowSchema.Type>
    }>
  }
>()("@will/core/Will") {
  static readonly makeGraph = (parts: {
    readonly commands: ReadonlyArray<Command.Any>
    readonly reactions?: ReadonlyArray<Reaction.Any> | undefined
  }) => ({
    commands: parts.commands.map((command) => ({
      tag: command.tag,
      events: command.events.map((event) => event.tag)
    })),
    reactions: (parts.reactions ?? []).map((reaction) => ({
      tag: reaction.tag,
      on: reaction.on.tag,
      events: reaction.events.map((event) => event.tag)
    }))
  })

  static readonly durableRetry = (
    retry: Reaction.Durable["retry"],
    options?: { readonly reactions?: ReadonlyArray<Reaction.Any> | undefined }
  ): Layer.Layer<Reaction.DurableRetry> =>
    Layer.succeed(Reaction.DurableRetry, {
      retry,
      tags: options?.reactions?.map((reaction) => reaction.tag)
    })

  static readonly layer = <
    const Commands extends ReadonlyArray<Command.Any>,
    const Reactions extends ReadonlyArray<Reaction.Any> = readonly []
  >(parts: {
    readonly commands: Commands
    readonly reactions?: Reactions
  }): Layer.Layer<
    Will,
    never,
    | SqlClient.SqlClient
    | Exclude<
        | Command.Identifier<Commands[number]>
        | Command.Identifier<Reactions[number]>
        | Event.Identifier<Commands[number]["events"][number]>
        | Event.Identifier<Reactions[number]["events"][number]>,
        WorkflowEngine.WorkflowInstance | WorkflowEngine.WorkflowEngine
      >
  > =>
    Layer.effect(Will)(
      Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient
        const context = yield* Effect.context<any>()
        const engine = yield* Effect.serviceOption(WorkflowEngine.WorkflowEngine)
        const fibers = yield* FiberSet.make()
        const state = { count: 0 }

        const declared: {
          readonly commands: ReadonlyArray<Command.Any>
          readonly reactions?: ReadonlyArray<Reaction.Any> | undefined
        } = parts
        const commands = new Map(
          declared.commands.map(
            (command) =>
              [command.tag, { command, handle: Context.getUnsafe(context, command as any) }] as [string, BoundCommand]
          )
        )
        const override = Option.getOrUndefined(Context.getOption(context, Reaction.DurableRetry))
        const getDurable = (tag: string): Reaction.Durable | undefined => {
          const own = Option.getOrUndefined(Context.getOption(context, Reaction.makeDurableKey(tag)))
          if (own === undefined || override === undefined) {
            return own
          }
          if (override.tags !== undefined && !override.tags.includes(tag)) {
            return own
          }
          return { ...own, retry: override.retry }
        }
        const reactions: ReadonlyArray<BoundReaction> = (declared.reactions ?? []).map((reaction) => ({
          reaction,
          handle: Context.getUnsafe(context, reaction as any),
          durable: getDurable(reaction.tag)
        }))
        const declaredEvents: ReadonlyArray<Event.Any> = [
          ...declared.commands.flatMap((command) => command.events),
          ...reactions.flatMap((item) => item.reaction.events)
        ]
        const projections = new Map<string, Event.Handle<Schema.Top>>(
          [
            ...declared.commands.flatMap((command) => command.events),
            ...reactions.flatMap((item) => item.reaction.events)
          ].map((event) => [event.tag, Context.getUnsafe(context, event as any)])
        )

        const begin = Option.getOrUndefined(
          Option.map(
            Option.liftPredicate(sql.driver, (driver) => serializableDrivers.has(driver)),
            () => serializable
          )
        )

        const retryConflicts = <A, E, R>(attempt: Effect.Effect<A, E, R>, left: number): Effect.Effect<A, E, R> =>
          Effect.catchCause(attempt, (cause) => {
            if (left === 0 || !isConflict(cause)) {
              return Effect.failCause(cause)
            }
            return Effect.flatMap(Random.nextBetween(1, 2 ** (conflictTimes - left + 2)), (millis) =>
              Effect.andThen(Effect.sleep(millis), retryConflicts(attempt, left - 1))
            )
          })

        const transact = <A, E, R>(effect: Effect.Effect<A, E, R>): Effect.Effect<A, E | SqlError.SqlError, R> => {
          const attempt = sql.withTransaction(effect)
          if (begin === undefined) {
            return attempt
          }
          return retryConflicts(Effect.provideService(attempt, SqlClient.BeginTransaction, begin), conflictTimes)
        }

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

        const getEvent = (events: ReadonlyArray<Event.Any>, tag: string) => events.find((event) => event.tag === tag)

        const append = (
          events: ReadonlyArray<Event.Any>,
          written: typeof WrittenEventSchema.Type,
          commandId: string,
          reactionId: string | null
        ) =>
          Effect.gen(function* () {
            const event = getEvent(events, written._tag)
            if (event === undefined) {
              return yield* Effect.die(new Error(`${written._tag} is not an event this handler declared`))
            }
            const id = yield* nextId("evt")
            const createdAt = yield* Clock.currentTimeMillis
            const encoded = yield* Schema.encodeUnknownEffect(event.payload as unknown as Schema.Codec<unknown>)(
              written.payload
            )
            yield* sql`
              INSERT INTO will_events (id, tag, key, payload, "commandId", "reactionId", "createdAt")
              VALUES (${id}, ${written._tag}, ${event.aggregate(written.payload)}, ${JSON.stringify(encoded)},
                ${commandId}, ${reactionId}, ${createdAt})`
            const projected = { id, commandId, payload: written.payload }
            const project = projections.get(written._tag)
            if (project !== undefined) {
              yield* Effect.provideService(project(projected), SqlClient.SqlClient, sql)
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

        const withNumericTime = (row: object) => ({
          ...row,
          createdAt: Number((row as { createdAt: unknown }).createdAt)
        })

        const workflows = new Map<string, Workflow.Any>()

        const runHandler = (handler: BoundReaction, cause: typeof AppendedEventSchema.Type) =>
          handler.handle({
            cause: { id: cause.id, commandId: cause.commandId, tag: cause.tag, payload: cause.payload }
          })

        const execute = (handler: BoundReaction, cause: typeof AppendedEventSchema.Type) => {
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
                    getEvent(handler.reaction.events, event._tag)?.payload as unknown as Schema.Codec<unknown>
                  )(event.payload),
                  (payload) => ({ _tag: event._tag, payload })
                )
              )
            )
          )
        }

        const enqueue = (records: ReadonlyArray<typeof AppendedEventSchema.Type>) =>
          Effect.forEach(
            records.flatMap((cause) =>
              reactions
                .filter((handler) => handler.reaction.on.tag === cause.tag)
                .map((handler) => ({ handler, cause }))
            ),
            ({ handler, cause }) =>
              Effect.gen(function* () {
                const reactionId = yield* nextId("rxn")
                const createdAt = yield* Clock.currentTimeMillis
                yield* sql`
                  INSERT INTO will_reactions (id, tag, "eventId", "commandId", status, error, "createdAt")
                  VALUES (${reactionId}, ${handler.reaction.tag}, ${cause.id}, ${cause.commandId}, 'pending', NULL,
                    ${createdAt})`
                return { reactionId, handler, cause } satisfies Job
              })
          )

        const commit = (job: Job, written: ReadonlyArray<typeof WrittenEventSchema.Type>) =>
          Effect.gen(function* () {
            const records = yield* Effect.forEach(written, (event) =>
              append(job.handler.reaction.events, event, job.cause.commandId, job.reactionId)
            )
            yield* finish(job.reactionId, { status: "done", error: null })
            return yield* enqueue(records)
          })

        const runAtomic = (job: Job): Effect.Effect<void> =>
          Effect.gen(function* () {
            const exit = yield* Effect.exit(
              transact(
                Effect.gen(function* () {
                  const written = yield* Effect.provideContext(runHandler(job.handler, job.cause), context)
                  return yield* commit(job, written)
                })
              )
            )
            if (exit._tag === "Failure") {
              yield* finish(job.reactionId, { status: "failed", error: Cause.pretty(exit.cause) })
              return
            }
            yield* start(exit.value)
          }).pipe(Effect.orDie)

        const run = (job: Job): Effect.Effect<void> => {
          if (job.handler.durable === undefined) {
            return runAtomic(job)
          }
          return runDurable(job)
        }

        const runDurable = (job: Job): Effect.Effect<void> =>
          Effect.gen(function* () {
            yield* sql`UPDATE will_reactions SET status = 'running' WHERE id = ${job.reactionId}`
            const exit = yield* Effect.exit(Effect.provideContext(execute(job.handler, job.cause), context))
            if (exit._tag === "Failure") {
              yield* finish(job.reactionId, { status: "failed", error: Cause.pretty(exit.cause) })
              return
            }
            const jobs = yield* transact(commit(job, exit.value))
            yield* start(jobs)
          }).pipe(Effect.orDie)

        const start = (jobs: ReadonlyArray<Job>): Effect.Effect<void> =>
          Effect.forEach(jobs, (job) => FiberSet.run(fibers, run(job)), { discard: true })

        const loadCause = (eventId: string, handler: BoundReaction) =>
          Effect.gen(function* () {
            const rows = yield* sql`SELECT * FROM will_events WHERE id = ${eventId}`
            const row = yield* Schema.decodeUnknownEffect(EventRowSchema)(withNumericTime(rows[0] ?? {}))
            const payload = yield* Schema.decodeUnknownEffect(
              handler.reaction.on.payload as unknown as Schema.Codec<unknown>
            )(JSON.parse(row.payload))
            return {
              id: row.id,
              tag: row.tag,
              commandId: row.commandId,
              payload
            } satisfies typeof AppendedEventSchema.Type
          }).pipe(Effect.orDie)

        const issues = getGraphIssues({ graph: Will.makeGraph(declared) })
        if (issues.length > 0) {
          return yield* Effect.die(new Error(issues.map((issue) => issue.message).join("\n")))
        }

        if (Option.isNone(engine) && reactions.some((item) => item.durable !== undefined)) {
          return yield* Effect.die(new Error("A durable reaction needs a WorkflowEngine: provide one to Will.layer"))
        }

        if (Option.isSome(engine)) {
          for (const handler of reactions) {
            const durable = handler.durable
            if (durable === undefined) {
              continue
            }
            const workflow = Workflow.make(`will/${handler.reaction.tag}`, {
              payload: { eventId: Schema.String },
              idempotencyKey: (payload) => payload.eventId,
              success: DurableEventsSchema
            })
            workflows.set(handler.reaction.tag, workflow)
            yield* engine.value.register(workflow, (payload) =>
              Effect.gen(function* () {
                const cause = yield* loadCause(payload.eventId, handler)
                return yield* Effect.orDie(
                  Activity.make({
                    name: `will/${handler.reaction.tag}`,
                    success: DurableEventsSchema,
                    error: Schema.Defect(),
                    execute: Effect.flatMap(runHandler(handler, cause), (events) =>
                      Effect.forEach(events, (event) =>
                        Effect.map(
                          Schema.encodeUnknownEffect(
                            getEvent(handler.reaction.events, event._tag)?.payload as unknown as Schema.Codec<unknown>
                          )(event.payload),
                          (payload) => ({ _tag: event._tag, payload })
                        )
                      )
                    )
                  }).pipe(Activity.retry({ schedule: durable.retry, name: `will/${handler.reaction.tag}/retry` }))
                )
              }).pipe(Effect.provideContext(context))
            )
          }
        }

        const unfinished = yield* Effect.orDie(
          Effect.flatMap(sql`SELECT * FROM will_reactions WHERE status IN ('pending', 'running') ORDER BY id`, (rows) =>
            Schema.decodeUnknownEffect(Schema.Array(ReactionRowSchema))(rows.map(withNumericTime))
          )
        )
        for (const row of unfinished) {
          const handler = reactions.find((item) => item.reaction.tag === row.tag)
          if (handler === undefined) {
            continue
          }
          if (row.status === "running" && handler.durable === undefined) {
            yield* Effect.orDie(
              finish(row.id, { status: "failed", error: "Interrupted: the process stopped while this reaction ran" })
            )
            continue
          }
          const cause = yield* loadCause(row.eventId, handler)
          yield* FiberSet.run(fibers, run({ reactionId: row.id, handler, cause }))
        }

        const decodeRows = <S extends Schema.Top>(schema: S, rows: ReadonlyArray<object>) =>
          Schema.decodeUnknownEffect(Schema.Array(schema) as unknown as Schema.Codec<ReadonlyArray<S["Type"]>>)(
            rows.map(withNumericTime)
          )

        return Will.of({
          dispatch: (command, payload) =>
            Effect.gen(function* () {
              const handler = commands.get(command.tag)
              if (handler === undefined) {
                return yield* new UnknownCommandError({ tag: command.tag })
              }
              const commandId = yield* nextId("cmd")
              const createdAt = yield* Clock.currentTimeMillis
              const appended = yield* transact(
                Effect.gen(function* () {
                  const written = yield* Effect.provideService(handler.handle({ payload }), SqlClient.SqlClient, sql)
                  const encoded = yield* Effect.orDie(
                    Schema.encodeUnknownEffect(command.payload as Schema.Codec<unknown>)(payload)
                  )
                  yield* Effect.orDie(sql`
                    INSERT INTO will_commands (id, tag, payload, "createdAt")
                    VALUES (${commandId}, ${command.tag}, ${JSON.stringify(getLoggedPayload({ payload, encoded }))}, ${createdAt})`)
                  const records = yield* Effect.orDie(
                    Effect.forEach(written, (event) => append(handler.command.events, event, commandId, null))
                  )
                  const jobs = yield* Effect.orDie(enqueue(records))
                  return { records, jobs }
                })
              ).pipe(Effect.catchIf(SqlError.isSqlError, (error) => Effect.die(error))) as Effect.Effect<
                { readonly records: ReadonlyArray<typeof AppendedEventSchema.Type>; readonly jobs: ReadonlyArray<Job> },
                unknown
              >
              yield* start(appended.jobs)
              return { commandId, events: appended.records.map((record) => ({ id: record.id, tag: record.tag })) }
            }) as Effect.Effect<any, any>,
          append: (events, options) =>
            Effect.gen(function* () {
              const unknown = events.find((event) => getEvent(declaredEvents, event._tag) === undefined)
              if (unknown !== undefined) {
                return yield* new UnknownEventError({ tag: unknown._tag })
              }
              const commandId = yield* nextId("cmd")
              const createdAt = yield* Clock.currentTimeMillis
              const react = options?.react ?? false
              const appended = yield* Effect.orDie(
                transact(
                  Effect.gen(function* () {
                    yield* sql`
                      INSERT INTO will_commands (id, tag, payload, "createdAt")
                      VALUES (${commandId}, ${"will.append"}, ${JSON.stringify({ react })}, ${createdAt})`
                    const records = yield* Effect.forEach(events, (event) =>
                      append(declaredEvents, event, commandId, null)
                    )
                    if (!react) {
                      return { records, jobs: [] }
                    }
                    return { records, jobs: yield* enqueue(records) }
                  })
                )
              )
              yield* start(appended.jobs)
              return { commandId, events: appended.records.map((record) => ({ id: record.id, tag: record.tag })) }
            }),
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
