import assert from "node:assert/strict"
import { isDeepStrictEqual } from "node:util"
import { Context, Effect, Layer, Schema } from "effect"
import { SqlClient } from "effect/sql"
import type * as Command from "../../feature/command/command.make.ts"
import type * as Reaction from "../../feature/reaction/reaction.make.ts"
import type * as Event from "../event/event.make.ts"
import type { UnknownCommandError, UnknownEventError } from "../will/will.schema.ts"
import { Will } from "../will/will.service.ts"
import type { RecordedSchema, ResultSchema } from "./scenario.schema.ts"

const getPicked = (payload: Readonly<Record<string, unknown>>, names: ReadonlyArray<string>) =>
  Object.fromEntries(names.map((name) => [name, payload[name]]))

const isLike = (actual: typeof RecordedSchema.Type, expected: typeof RecordedSchema.Type) =>
  actual.tag === expected.tag &&
  isDeepStrictEqual(getPicked(actual.payload, Object.keys(expected.payload)), expected.payload)

const isRowLike = (actual: Readonly<Record<string, unknown>>, expected: Readonly<Record<string, unknown>>) =>
  isDeepStrictEqual(getPicked(actual, Object.keys(expected)), expected)

export class Scenario extends Context.Service<
  Scenario,
  {
    readonly given: (...events: ReadonlyArray<Event.Written<string, unknown>>) => Effect.Effect<void, UnknownEventError>
    readonly run: <C extends Command.Any>(
      command: C,
      payload: C["payload"]["Type"]
    ) => Effect.Effect<void, C["error"]["Type"] | UnknownCommandError>
    readonly when: <C extends Command.Any>(
      command: C,
      payload: C["payload"]["Type"]
    ) => Effect.Effect<typeof ResultSchema.Type, C["error"]["Type"] | UnknownCommandError>
    readonly rows: (table: string) => Effect.Effect<ReadonlyArray<Readonly<Record<string, unknown>>>>
  }
>()("@will/core/Scenario") {
  static readonly layer = Layer.effect(
    Scenario,
    Effect.gen(function* () {
      const will = yield* Will
      const sql = yield* SqlClient.SqlClient
      return Scenario.of({
        given: (...events) => Effect.asVoid(will.append(events)),
        run: (command, payload) => Effect.andThen(will.dispatch(command, payload), will.idle),
        when: (command, payload) =>
          Effect.gen(function* () {
            const { commandId } = yield* will.dispatch(command, payload)
            yield* will.idle
            const log = yield* will.log
            const mine = log.events
              .filter((event) => event.commandId === commandId)
              .map((event) => ({ reactionId: event.reactionId, tag: event.tag, payload: JSON.parse(event.payload) }))
            return {
              commandId,
              wrote: mine.filter((event) => event.reactionId === null).map(({ tag, payload }) => ({ tag, payload })),
              reacted: mine.filter((event) => event.reactionId !== null).map(({ tag, payload }) => ({ tag, payload })),
              failed: log.reactions
                .filter((reaction) => reaction.commandId === commandId && reaction.status === "failed")
                .map((reaction) => reaction.tag)
            }
          }),
        rows: (table) => Effect.orDie(sql<Readonly<Record<string, unknown>>>`SELECT * FROM ${sql(table)}`)
      })
    })
  )

  static readonly given = (...events: ReadonlyArray<Event.Written<string, unknown>>) =>
    Effect.flatMap(Scenario, (scenario) => scenario.given(...events))

  static readonly run = <C extends Command.Any>(command: C, payload: C["payload"]["Type"]) =>
    Effect.flatMap(Scenario, (scenario) => scenario.run(command, payload))

  static readonly when = <C extends Command.Any>(command: C, payload: C["payload"]["Type"]) =>
    Effect.flatMap(Scenario, (scenario) => scenario.when(command, payload))

  static readonly rows = (table: string) => Effect.flatMap(Scenario, (scenario) => scenario.rows(table))

  static readonly like = <E extends Event.Any>(
    event: E,
    payload: Partial<E["payload"]["Type"]>
  ): typeof RecordedSchema.Type => {
    const fields = (event.payload as unknown as Schema.Struct<Schema.Struct.Fields>).fields
    return {
      tag: event.tag,
      payload: Object.fromEntries(
        Object.entries(payload).map(([name, value]) => [
          name,
          Schema.encodeUnknownSync(fields[name] as unknown as Schema.Codec<unknown>)(value)
        ])
      )
    }
  }

  static readonly assertWrote = (
    result: typeof ResultSchema.Type,
    expected: ReadonlyArray<typeof RecordedSchema.Type>
  ): void => {
    assert.deepStrictEqual(
      result.wrote.map((actual, index) => ({
        tag: actual.tag,
        payload: getPicked(actual.payload, Object.keys(expected[index]?.payload ?? {}))
      })),
      expected,
      "the events the command wrote"
    )
  }

  static readonly assertReacted = (
    result: typeof ResultSchema.Type,
    expected: ReadonlyArray<typeof RecordedSchema.Type>,
    options?: { readonly failed?: ReadonlyArray<Reaction.Any> | undefined; readonly only?: boolean | undefined }
  ): void => {
    for (const event of expected) {
      assert.ok(
        result.reacted.some((actual) => isLike(actual, event)),
        `expected reactions to write ${JSON.stringify(event)}, but they wrote ${JSON.stringify(result.reacted)}`
      )
    }
    if (options?.only === true) {
      assert.strictEqual(result.reacted.length, expected.length, `reactions wrote ${JSON.stringify(result.reacted)}`)
    }
    assert.deepStrictEqual(
      [...result.failed].toSorted(),
      (options?.failed ?? []).map((reaction) => reaction.tag).toSorted(),
      "the reactions that failed"
    )
  }

  static readonly assertRows = (
    actual: ReadonlyArray<Readonly<Record<string, unknown>>>,
    expected: ReadonlyArray<Readonly<Record<string, unknown>>>
  ): void => {
    assert.strictEqual(
      actual.length,
      expected.length,
      `expected ${JSON.stringify(expected)}, found ${JSON.stringify(actual)}`
    )
    for (const row of expected) {
      assert.ok(
        actual.some((found) => isRowLike(found, row)),
        `expected a row like ${JSON.stringify(row)} in ${JSON.stringify(actual)}`
      )
    }
  }
}
