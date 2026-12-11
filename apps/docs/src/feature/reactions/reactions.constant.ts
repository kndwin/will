import type { PageSchema } from "../../platform/content/content.schema.ts"
import { reactionCode } from "../../platform/example/example.constant.ts"

const durableRetryCode = `InvoiceWill.make().pipe(
  Layer.provide([Mailer.failing, WorkflowEngine.layerMemory, Will.durableRetry(Schedule.recurs(2))])
)`

export const reactionsPage: typeof PageSchema.Type = {
  title: "Reactions",
  summary:
    "A reaction runs after an event and returns new events. It is where side effects live, and it can be made durable.",
  sections: [
    {
      heading: "What a reaction is",
      blocks: [
        {
          _tag: "Text",
          text: "A reaction is the step between one event and the next: a Reaction.Service class names the event it runs after and the events it may return, and its handler, a Layer for that class, does the work."
        },
        { _tag: "Code", title: "invoice.reaction.make.ts", code: reactionCode, language: "ts" },
        {
          _tag: "Text",
          text: "A reaction starts once its event has committed, never inside the command's transaction. A plain reaction then runs in one transaction of its own: what its handler reads, the events it returns and their projections commit together, so nothing can change between the read and the write. A durable reaction's handler runs outside any transaction, since it calls the outside world, and the events it returns are appended in a transaction of their own. Either way they can set off further reactions."
        }
      ]
    },
    {
      heading: "Where side effects go",
      blocks: [
        {
          _tag: "Table",
          columns: ["Part", "Reads tables", "Writes tables", "Calls the outside world", "Returns events"],
          rows: [
            ["Command handler", "yes", "no", "no", "yes"],
            ["Projection", "no", "yes", "no", "no"],
            ["Plain reaction handler", "yes", "no", "no", "yes"],
            ["Durable reaction handler", "yes", "no", "yes", "yes"]
          ]
        },
        {
          _tag: "Text",
          text: "Sending mail, charging a card and calling another system all happen in a durable reaction, which runs outside a transaction and is retried; a plain reaction holds a transaction open while it runs, so it only reads and decides. What it learned comes back as an event, so the outcome of a side effect is a recorded fact like any other."
        }
      ]
    },
    {
      heading: "Surviving a restart",
      blocks: [
        {
          _tag: "Text",
          text: "A reaction's row is written to will_reactions as pending in the transaction that appends its event, so an event can't commit without the reactions it owes. A plain reaction goes from pending to done in the transaction that appends its events, or to failed if its handler fails, and then nothing it wrote is kept. If the process stops part way, the transaction rolls back and the row is still pending. A durable reaction's row goes to running when its handler starts, and to done or failed when it ends. When Will.layer is built it picks up every row left pending or running: a pending one runs, and a running durable one runs again. A plain row left running by an earlier version of Will is recorded as failed. Will's tables must exist before the layer is built."
        }
      ]
    },
    {
      heading: "Durable reactions",
      blocks: [
        {
          _tag: "Text",
          text: "By default a reaction is a plain Effect. Pipe its handler layer through the reaction's own durable({ retry }) and the runtime runs it once per event: a handler that finished is never run again for that event, and one that failed is run again on the retry Schedule. The reaction says what happens and the layer says how well it must survive; the handler's body stays a plain Effect either way. Today the runtime does this with a Workflow from effect/workflow, keyed by the event, with the handler as its one Activity."
        },
        {
          _tag: "Table",
          columns: ["", "Plain", "Durable"],
          rows: [
            [
              "Runs as",
              "an Effect, in one transaction with the events it returns",
              "the same Effect, inside a Workflow the runtime owns"
            ],
            ["After a failure", "is recorded as failed, and writes nothing", "is retried on its Schedule"],
            ["After a restart, if it had not started", "runs", "runs"],
            ["After a restart, if it was running", "rolled back, so it runs again", "runs again"],
            [
              "Good for",
              "decisions over the tables: closing a list, freeing a slot",
              "payments, mail, anything slow or costly to repeat"
            ]
          ]
        },
        {
          _tag: "Text",
          text: "A test has no minute to wait between retries. Provide Will.durableRetry(schedule) alongside the handlers and every durable reaction retries on that schedule instead of its own; pass { reactions: [X] } to change only those."
        },
        { _tag: "Code", title: "a test's world", code: durableRetryCode, language: "ts" }
      ]
    },
    {
      heading: "Why a plain reaction is one transaction",
      blocks: [
        {
          _tag: "Text",
          text: "A reaction often decides from the tables: CloseList writes ListCompleted only when no todo on the list is open. If it read in one transaction and appended in another, a command could commit in between: AddTodo adds an open todo after CloseList has read, and the list is closed with an open todo on it. Running the read, the events and their projections in one transaction leaves no gap. The transaction is serializable, like a command's: on SQLite a command waits for the reaction to commit, and on Postgres whichever commits second is aborted and run again, now seeing the first."
        }
      ]
    },
    {
      heading: "Still one call stack",
      blocks: [
        {
          _tag: "Text",
          text: "An event returned by a reaction carries the command id of the event that set the reaction off, and names that reaction and event as its cause. However many reactions deep the work goes, it stays attached to the command that began it."
        }
      ]
    },
    {
      heading: "Failing is an event too",
      blocks: [
        {
          _tag: "Text",
          text: "A reaction answers with events either way. Declare the event for when it worked and the event for when it didn't, and return the one that happened: NotifyAssignee may write NotificationSent or NotificationFailed. A failure that is a fact, such as an address that can't be reached, is then in the log and in a table, and another reaction can run after it. Only a failure nobody planned for leaves the reaction marked failed with no event."
        },
        {
          _tag: "Text",
          text: "This works the same when the reaction is durable: the handler catches the typed error and returns the failed event, and the runtime records that result."
        }
      ]
    }
  ]
}
