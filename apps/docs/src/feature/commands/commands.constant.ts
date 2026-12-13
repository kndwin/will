import type { PageSchema } from "../../platform/content/content.schema.ts"
import { commandCode, commandStacks } from "../../platform/example/example.constant.ts"

const record = `{
  "id": "cmd_01J9…",
  "tag": "PayInvoice",
  "payload": { "invoiceId": "inv_42" },
  "result": "ok",
  "events": ["evt_01J9…"]
}`

const redactedCode = `export class SignInCommand extends Command.Service<SignInCommand>()("SignIn", {
  payload: { email: Schema.String, password: Schema.Redacted(Schema.String) },
  events: [StaffSignedInEvent],
  error: CredentialsInvalidError
}) {}`

const redactedRecord = `{
  "tag": "SignIn",
  "payload": { "email": "sam@clinic.test", "password": "<redacted>" }
}`

const appendCode = `yield* will.append([
  InvoiceIssuedEvent.make({ invoiceId: "inv_5", total: 90 }),
  InvoicePaidEvent.make({ invoiceId: "inv_5", amount: 90 })
])`

const scenarioCode = `it.live("paying sends a receipt", () =>
  Effect.gen(function* () {
    // Arrange
    yield* Scenario.given(InvoiceIssuedEvent.make({ invoiceId: "inv_1", total: 120 }))
    // Act
    const result = yield* Scenario.when(PayInvoiceCommand, { invoiceId: "inv_1" })
    // Assert
    Scenario.assertWrote(result, [Scenario.like(InvoicePaidEvent, { amount: 120 })])
    Scenario.assertReacted(result, [Scenario.like(ReceiptSentEvent, { invoiceId: "inv_1" })])
  }).pipe(Effect.provide(Scenario.layer.pipe(Layer.provideMerge(World))))
)`

export const commandsPage: typeof PageSchema.Type = {
  title: "Commands",
  summary:
    "A command is a request to change something. It is the only thing that starts work in Will, and every event traces back to one.",
  sections: [
    {
      heading: "What a command is",
      blocks: [
        {
          _tag: "Text",
          text: "In most event logs anything can write an event. Will puts one rule in front of it: an event is written because a command ran. A Command.Service class declares the request, with its payload, the events it may write and the errors it may fail with. Its handler is a Layer for that class, and it decides."
        },
        { _tag: "Code", title: "invoice.command.make.ts", code: commandCode, language: "ts" },
        {
          _tag: "Text",
          text: "Each command is the root of a call stack: the events it may write, the reactions to those, and what they return in turn."
        },
        commandStacks
      ]
    },
    {
      heading: "What a handler may do",
      blocks: [
        {
          _tag: "Table",
          columns: ["It may", "It may not"],
          rows: [
            [
              "Read any table. They are current, because projections commit with the events.",
              "Write a table. Only a projection does."
            ],
            [
              "Fail with one of its declared errors, which writes nothing.",
              "Call an outside service. That is a reaction's work."
            ],
            ["Return one or more of the events it declared.", "Return an event it didn't declare."]
          ]
        },
        {
          _tag: "Text",
          text: "That leaves a handler as a decision: given this request and the state of the tables, which facts are now true? It is the part of a service method that was always the business logic."
        }
      ]
    },
    {
      heading: "One command, one transaction",
      blocks: [
        {
          _tag: "Text",
          text: "Running a command reads, decides, appends the returned events and applies their projections inside one database transaction. Either all of it commits or none of it does, and when the call returns, the tables already show the result."
        },
        {
          _tag: "Text",
          text: "The transaction is serializable: it commits as if no other ran at the same time, so two commands that each read a slot as free can't both book it. SQLite gets this by running one writer at a time. On Postgres, Will begins the transaction at ISOLATION LEVEL SERIALIZABLE, and when Postgres aborts it for a conflict with another, runs it again, up to ten times. So on Postgres a handler can run more than once for one dispatch: it should read and decide, and leave side effects to a durable reaction."
        }
      ]
    },
    {
      heading: "Every event has a command",
      blocks: [
        {
          _tag: "Text",
          text: "Each run of a command is recorded with an id, and each event it writes carries that id. Events returned by a reaction carry it too, along with the event that caused the reaction. So any row in the log can be followed back to the one request that began it."
        },
        { _tag: "Code", title: "a recorded command", code: record, language: "plain" }
      ]
    },
    {
      heading: "Secrets stay out of the log",
      blocks: [
        {
          _tag: "Text",
          text: 'The log keeps every command\'s payload, so a field a handler needs but the log must not keep, such as a password it checks, is declared as Schema.Redacted. The handler gets the value as a Redacted, and the payload written to will_commands has "<redacted>" in its place, at any depth.'
        },
        { _tag: "Code", title: "sign-in.command.make.ts", code: redactedCode, language: "ts" },
        { _tag: "Code", title: "what will_commands keeps", code: redactedRecord, language: "plain" }
      ]
    },
    {
      heading: "Appending facts",
      blocks: [
        {
          _tag: "Text",
          text: "will.append writes events without a command handler: facts imported from elsewhere, or the state a test starts from. Their rows and projections commit in one transaction, under a command tagged will.append, so they still have a command to follow back to. No reaction runs unless you pass { react: true }, and an event no command or reaction declares fails with UnknownEventError, writing nothing."
        },
        { _tag: "Code", title: "a test's starting state", code: appendCode, language: "ts" }
      ]
    },
    {
      heading: "Testing a module",
      blocks: [
        {
          _tag: "Text",
          text: "@will/core/scenario is a Scenario service over Will, for tests. given appends facts, run dispatches and waits for its reactions, and when does the same and returns what the command wrote, what its reactions wrote and which reactions failed. like(Event, fields) names only the fields a test cares about, typed by the event. assertReacted fails if a reaction failed that the test didn't name. Provide Scenario.layer over your Will layer."
        },
        { _tag: "Code", title: "invoice.test.ts", code: scenarioCode, language: "ts" }
      ]
    }
  ]
}
