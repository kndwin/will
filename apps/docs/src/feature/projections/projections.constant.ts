import type { PageSchema } from "../../platform/content/content.schema.ts"
import { eventHandlerCode } from "../../platform/example/example.constant.ts"

const transaction = `BEGIN
  -- the handler reads
  SELECT total FROM invoices WHERE id = 'inv_42' AND status = 'open'

  -- the event is appended
  INSERT INTO will_events (id, tag, command_id, payload) VALUES (…)

  -- its projection runs
  UPDATE invoices SET status = 'paid' WHERE id = 'inv_42'
COMMIT`

export const projectionsPage: typeof PageSchema.Type = {
  title: "Projections",
  summary:
    "A projection writes an event into tables, and that is the only thing an event does. This one constraint is what keeps Will strongly consistent.",
  sections: [
    {
      heading: "Events only project to tables",
      blocks: [
        {
          _tag: "Text",
          text: "An event is declared like a command and a reaction, as a class, and its projection is its handler: InvoicePaidEvent.toLayer takes the statement that event runs and gives back a Layer. Will.layer requires one for every event its commands and reactions can write, so an event nobody projects is a type error. An event handler has no other power: it can't send mail, call an API or write another event. It turns a fact into rows."
        },
        { _tag: "Code", title: "invoice.event.layer.live.ts", code: eventHandlerCode, language: "ts" },
        {
          _tag: "Text",
          text: "The handler gets the event and returns an Effect. It is never passed the SqlClient: with effect/sql it takes the client once, when its layer is built, and the statement still joins the command's transaction. So it can be raw effect/sql, an effect-qb plan or a reylo query, and whichever it is runs in Will's transaction. An event has one handler. If it has to change two tables, that one handler writes both, and an event that changes none still says so, with a handler that does nothing."
        }
      ]
    },
    {
      heading: "Why that makes it consistent",
      blocks: [
        {
          _tag: "Text",
          text: "Event sourcing is usually eventually consistent: a write lands in the log, and a read model catches up some time later, so a read straight after a write can miss it. That happens because a projection can be anything, so it has to run on its own."
        },
        {
          _tag: "Text",
          text: "In Will a projection is only ever SQL against the database that holds the log. So it runs inside the transaction that appends the event. The log and the tables commit together, and there is no moment at which one is ahead of the other."
        },
        { _tag: "Code", title: "one command, one transaction", code: transaction, language: "sql" }
      ]
    },
    {
      heading: "What you get",
      blocks: [
        {
          _tag: "Cards",
          cards: [
            {
              label: "reads",
              title: "Read your writes",
              text: "A query after a command sees its result. Handlers decide against tables that are never stale."
            },
            {
              label: "constraints",
              title: "The database still checks",
              text: "A unique index or foreign key that a projection breaks fails the transaction, so the event is not written either."
            },
            {
              label: "rebuilds",
              title: "Tables are derived",
              text: "The log is the source. A table can be dropped and rebuilt by replaying its projection over the events."
            }
          ]
        }
      ]
    }
  ]
}
