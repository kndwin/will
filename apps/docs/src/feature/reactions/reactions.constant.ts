import type { PageSchema } from "../../platform/content/content.schema.ts"
import { reactionCode } from "../../platform/example/example.constant.ts"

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
          text: "Effect's EventLog has events and handlers. Will adds the step between one event and the next: Reaction.make names the event it runs after and the events it may return, and ReactionHandler.make does the work."
        },
        { _tag: "Code", title: "invoice.reaction.ts", code: reactionCode, language: "ts" },
        {
          _tag: "Text",
          text: "A reaction starts once its event has committed, never inside the command's transaction. The events it returns are appended and projected in a transaction of their own, and they can set off further reactions."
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
            ["Reaction handler", "yes", "no", "yes", "yes"]
          ]
        },
        {
          _tag: "Text",
          text: "Sending mail, charging a card and calling another system all happen in a reaction. What it learned comes back as an event, so the outcome of a side effect is a recorded fact like any other."
        }
      ]
    },
    {
      heading: "Durable reactions",
      blocks: [
        {
          _tag: "Text",
          text: "By default a reaction is a plain Effect. With durable: true it runs as a Workflow from effect/workflow, keyed by the event it reacts to, and each side effect inside it is an Activity. If the process dies half way, the workflow resumes and finished activities are not run again."
        },
        {
          _tag: "Table",
          columns: ["", "Plain", "Durable"],
          rows: [
            ["Runs as", "an Effect", "a Workflow, with Activities"],
            ["After a crash", "runs again from the start", "resumes after the last finished activity"],
            ["Good for", "work that is cheap and safe to repeat", "payments, mail, anything slow or costly to repeat"]
          ]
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
    }
  ]
}
