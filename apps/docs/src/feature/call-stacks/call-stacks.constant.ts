import type { PageSchema } from "../../platform/content/content.schema.ts"
import { commandStacks, eventStacks, stacksCode } from "../../platform/example/example.constant.ts"

const bigger = `CancelSubscription               command
├─ SubscriptionCancelled         event     → subscriptions
│  ├─ RefundUnusedTime           reaction
│  │  └─ RefundIssued            event     → refunds
│  └─ RevokeSeats                reaction
│     └─ SeatsRevoked            event     → seats
└─ CancellationReasonRecorded    event     → cancellation_reasons`

export const callStacksPage: typeof PageSchema.Type = {
  title: "Call stacks",
  summary:
    "A Will module declares what follows from what. That turns a feature into one tree to get right, which is a task a coding agent does well.",
  sections: [
    {
      heading: "A feature is a tree",
      blocks: [
        {
          _tag: "Text",
          text: "Read a module's declarations in order and they form a call stack: a command, the events it may write, the reactions to each event, and the events those return. Nothing runs outside it, because nothing else is allowed to write."
        },
        commandStacks,
        { _tag: "Code", title: "a larger one", code: bigger, language: "plain" }
      ]
    },
    {
      heading: "From a command, or from an event",
      blocks: [
        {
          _tag: "Text",
          text: "A stack starts wherever you ask. From a command it is everything one request can cause. From an event it is what follows once that fact is written, which is the question to ask when changing a reaction: what else does this set off?"
        },
        eventStacks,
        {
          _tag: "Text",
          text: "Both come from the same declarations. Will.makeGraph turns the commands and reactions into a graph, getDeclaredStacks walks it from each command, and getEventStack walks it from one event."
        },
        { _tag: "Code", title: "reading the stacks", code: stacksCode, language: "ts" }
      ]
    },
    {
      heading: "Why that helps an agent",
      blocks: [
        {
          _tag: "Text",
          text: "In a service method, the order of the checks, the writes and the calls is the design, and it is implicit: an agent has to infer it from the body, and a wrong order still compiles. In Will the order is the declaration. The agent's job is to write the right call stack, and each node in it is small."
        },
        {
          _tag: "Cards",
          cards: [
            {
              label: "plan",
              title: "The tree comes first",
              text: "An agent can propose a feature as a call stack before writing any handler, and a person can review that in a few lines."
            },
            {
              label: "scope",
              title: "Each node does one thing",
              text: "A handler decides, a projection writes rows, a reaction does a side effect. There is one place for each line of code."
            },
            {
              label: "check",
              title: "The types hold the edges",
              text: "A command can only return events it declared, and a reaction only reacts to an event that exists."
            }
          ]
        }
      ]
    },
    {
      heading: "What can be checked before running",
      blocks: [
        {
          _tag: "Text",
          text: "Because the stack is declared, a module can be checked as a graph. These are the checks Will is designed to make:"
        },
        {
          _tag: "Table",
          columns: ["Check", "What it catches"],
          rows: [
            ["Every event has a writer", "An event no command or reaction can return is dead."],
            ["Every event has a projection", "An event nobody projects: Will.layer needs a handler for each, by type."],
            ["A handler returns only declared events", "A command reaching into another module's facts."],
            ["Reactions don't loop", "A reaction whose events lead back to its own trigger."],
            ["Side effects sit in reactions", "An API call inside a command handler or a projection."]
          ]
        }
      ]
    },
    {
      heading: "And after running",
      blocks: [
        {
          _tag: "Text",
          text: "The recorded log has the same shape as the declaration: each event carries its command and its cause. When something goes wrong, an agent can read the actual stack of one request and compare it with the declared one, instead of piecing a story together from logs."
        }
      ]
    }
  ]
}
