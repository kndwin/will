import type { PageSchema } from "../../platform/content/content.schema.ts"
import { moduleCode } from "../../platform/example/example.constant.ts"

const before = `invoice/
  invoice.repo.ts          findById, insert, markPaid
  invoice.service.ts       payInvoice: load, check, save, send the receipt`

const after = `invoice/
  invoice.event.ts         InvoiceIssued, InvoicePaid
  invoice.command.ts       PayInvoice: check, return InvoicePaid
  invoice.projection.ts    InvoicePaid → invoices
  invoice.reaction.ts      InvoicePaid → SendReceipt → ReceiptSent or ReceiptFailed
  invoice.module.ts        the four, put together`

export const modulesPage: typeof PageSchema.Type = {
  title: "Modules",
  summary:
    "A module writes commands and events where it used to write a repository and a service. The same work, turned into event sourcing.",
  sections: [
    {
      heading: "From repo and service",
      blocks: [
        {
          _tag: "Text",
          text: "The usual module is a repository that reads and writes rows, and a service whose methods call it. One service method ends up holding the rule, the write and the side effects together, in whatever order it was written in."
        },
        { _tag: "Code", title: "before", code: before, language: "plain" },
        {
          _tag: "Text",
          text: "A Will module splits that method along its seams. The rule is a command handler, the write is a projection, the side effects are reactions, and events are what passes between them."
        },
        { _tag: "Code", title: "after", code: after, language: "plain" }
      ]
    },
    {
      heading: "Where each piece goes",
      blocks: [
        {
          _tag: "Table",
          columns: ["In a repo and service", "In a Will module"],
          rows: [
            ["A service method", "A command"],
            ["The checks at the top of the method", "The command's handler"],
            ["repo.insert and repo.update", "A projection, run for you when the event is written"],
            ["repo.find", "A plain query. Tables are current, so reads need nothing special."],
            ["Calling another service afterwards", "A reaction to the event"],
            ["An audit table someone remembered to write", "The event log, which is the source"]
          ]
        }
      ]
    },
    {
      heading: "Module.make",
      blocks: [
        {
          _tag: "Text",
          text: "Module.make collects a module's commands, projections and reactions under one name; the events come with them. It lists declarations, not handlers: each handler is a Layer provided to Will.layer, and leaving one out is a type error. It is the unit an app composes, and because everything in it is declared, it is also where the module's call stacks can be read from."
        },
        { _tag: "Code", title: "invoice.module.ts", code: moduleCode, language: "ts" }
      ]
    },
    {
      heading: "Reads are not Will's",
      blocks: [
        {
          _tag: "Text",
          text: "Will only touches commands and events. It never serves a read. Because the tables are always level with the log, a read is whatever reads a table best: a query file next to the module, or a Warp shape that streams the table to the client."
        },
        {
          _tag: "Table",
          columns: ["Read", "Where", "Example"],
          rows: [
            [
              "A query",
              "invoice.query.ts: an Effect that selects from the tables and writes nothing.",
              "apps/example-base"
            ],
            ["A shape", "invoice.shape.ts: Warp streams the projected table's rows to the client.", "apps/example-warp"]
          ]
        },
        {
          _tag: "Text",
          text: "How the SQL is written is also not Will's concern. A command handler, a projection and a query are Effects that use the SqlClient, so they can be raw effect/sql, an effect-qb plan or a reylo query. apps/example-base has one server for each, and they behave the same."
        }
      ]
    }
  ]
}
