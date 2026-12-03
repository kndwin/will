import { assert, describe, it } from "@effect/vitest"
import { getDeclaredStacks, getGraphIssues, getRecordedStack, getStackText } from "./call-stack.pure.ts"

const graph = {
  name: "invoice",
  commands: [{ tag: "PayInvoice", events: ["InvoicePaid"] }],
  reactions: [{ tag: "SendReceipt", on: "InvoicePaid", events: ["ReceiptSent"], durable: true }],
  projected: ["InvoicePaid", "ReceiptSent"]
}

describe("getDeclaredStacks", () => {
  it("follows each command through its events and their reactions", () => {
    // Arrange
    const input = { graph }
    // Act
    const text = getStackText({ lines: getDeclaredStacks(input)[0]! })
    // Assert
    assert.strictEqual(
      text,
      [
        "PayInvoice                       command",
        "└─ InvoicePaid                   event     projected",
        "   └─ SendReceipt                reaction  durable",
        "      └─ ReceiptSent             event     projected"
      ].join("\n")
    )
  })
})

describe("getGraphIssues", () => {
  it("finds nothing wrong with a module whose events all do something", () => {
    // Arrange
    const input = { graph }
    // Act
    const issues = getGraphIssues(input)
    // Assert
    assert.deepStrictEqual(issues, [])
  })

  it("flags an event nothing projects or reacts to, and a reaction that leads back to itself", () => {
    // Arrange
    const looping = {
      ...graph,
      reactions: [
        { tag: "SendReceipt", on: "InvoicePaid", events: ["ReceiptSent"], durable: false },
        { tag: "PayAgain", on: "ReceiptSent", events: ["InvoicePaid", "Ignored"], durable: false }
      ]
    }
    // Act
    const issues = getGraphIssues({ graph: looping }).map((issue) => [issue.kind, issue.tag])
    // Assert
    assert.deepStrictEqual(issues, [
      ["event-without-effect", "Ignored"],
      ["reaction-loop", "SendReceipt"]
    ])
  })
})

describe("getRecordedStack", () => {
  it("rebuilds one command's stack from the log, leaving other commands out", () => {
    // Arrange
    const input = {
      command: { id: "cmd_1", tag: "PayInvoice" },
      events: [
        { id: "evt_1", tag: "InvoicePaid", commandId: "cmd_1", reactionId: null },
        { id: "evt_2", tag: "ReceiptSent", commandId: "cmd_1", reactionId: "rxn_1" },
        { id: "evt_3", tag: "InvoicePaid", commandId: "cmd_2", reactionId: null }
      ],
      reactions: [{ id: "rxn_1", tag: "SendReceipt", eventId: "evt_1", status: "done" }]
    }
    // Act
    const lines = getRecordedStack(input).map((line) => [line.depth, line.tag])
    // Assert
    assert.deepStrictEqual(lines, [
      [0, "PayInvoice"],
      [1, "InvoicePaid"],
      [2, "SendReceipt"],
      [3, "ReceiptSent"]
    ])
  })
})
