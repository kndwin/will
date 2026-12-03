import { assert, describe, it } from "@effect/vitest"
import { getStackTexts } from "./invoice-board.pure.ts"

const log = {
  commands: [
    { id: "cmd_1", tag: "IssueInvoice", payload: "{}", createdAt: 1 },
    { id: "cmd_2", tag: "PayInvoice", payload: "{}", createdAt: 2 }
  ],
  events: [
    {
      id: "evt_1",
      tag: "InvoiceIssued",
      primaryKey: "a",
      payload: "{}",
      commandId: "cmd_1",
      reactionId: null,
      createdAt: 1
    },
    {
      id: "evt_2",
      tag: "InvoicePaid",
      primaryKey: "a",
      payload: "{}",
      commandId: "cmd_2",
      reactionId: null,
      createdAt: 2
    }
  ],
  reactions: [
    {
      id: "rxn_1",
      tag: "SendReceipt",
      eventId: "evt_2",
      commandId: "cmd_2",
      status: "running" as const,
      error: null,
      createdAt: 3
    }
  ]
}

describe("getStackTexts", () => {
  it("writes the newest commands first, each with what it has caused so far", () => {
    // Arrange
    const input = { log, limit: 1 }
    // Act
    const stacks = getStackTexts(input)
    // Assert
    assert.deepStrictEqual(stacks, [
      {
        id: "cmd_2",
        text: [
          "PayInvoice                       command",
          "└─ InvoicePaid                   event",
          "   └─ SendReceipt                reaction  running"
        ].join("\n")
      }
    ])
  })
})
