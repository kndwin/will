import { assert, describe, it } from "@effect/vitest"
import { getAdvancedState, getDispatchedState, getScriptedCommand, getTickedState } from "./invoice-demo.pure.ts"

const invoiceDemoState = {
  invoices: [
    { id: "inv_1", customer: "Acme", total: 120, status: "open" as const, receipt: "none" as const },
    { id: "inv_2", customer: "Globex", total: 80, status: "closed" as const, receipt: "sent" as const }
  ],
  stacks: [],
  seq: 1,
  mailer: "delivers" as const,
  touched: null,
  rev: 0,
  tick: 0
}

const pay = (invoiceId: string) => ({ tag: "PayInvoice" as const, invoiceId })

describe("getDispatchedState", () => {
  it("issues an invoice as a row and a call stack with no reaction", () => {
    // Arrange
    const command = { tag: "IssueInvoice" as const, invoiceId: "" }
    // Act
    const state = getDispatchedState({ state: invoiceDemoState, command })
    // Assert
    assert.deepStrictEqual(state.invoices.at(-1), {
      id: "inv_3",
      customer: "Initech",
      total: 240,
      status: "open",
      receipt: "none"
    })
    assert.deepStrictEqual(state.stacks[0], {
      seq: 1,
      command: "IssueInvoice",
      invoiceId: "inv_3",
      rejected: false,
      reaction: null,
      follow: null,
      at: 0,
      receiptFrom: null,
      receiptTo: null,
      followFrom: null,
      followTo: null
    })
  })

  it("pays an open invoice in the same step that queues its receipt", () => {
    // Arrange
    const command = pay("inv_1")
    // Act
    const state = getDispatchedState({ state: invoiceDemoState, command })
    // Assert
    assert.strictEqual(state.invoices[0]?.status, "paid")
    assert.deepStrictEqual(state.stacks[0]?.reaction, { status: "pending", attempt: 0, outcome: null })
  })

  it("rejects paying an invoice that is not open, and writes nothing", () => {
    // Arrange
    const command = pay("inv_2")
    // Act
    const state = getDispatchedState({ state: invoiceDemoState, command })
    // Assert
    assert.deepStrictEqual(state.invoices, invoiceDemoState.invoices)
    assert.strictEqual(state.stacks[0]?.rejected, true)
    assert.strictEqual(state.stacks[0]?.reaction, null)
  })
})

const run = (state: Parameters<typeof getAdvancedState>[0]["state"], times: number) =>
  Array.from({ length: times }).reduce<ReadonlyArray<Parameters<typeof getAdvancedState>[0]["state"]>>(
    (all) => [...all, getAdvancedState({ state: all.at(-1) ?? state })],
    [state]
  )

describe("getAdvancedState", () => {
  it("sends the receipt, then closes the invoice in a reaction to that", () => {
    // Arrange
    const paid = getDispatchedState({ state: invoiceDemoState, command: pay("inv_1") })
    // Act
    const states = run(paid, 5)
    // Assert
    assert.deepStrictEqual(
      states.map((state) => [state.stacks[0]?.reaction?.status, state.stacks[0]?.follow]),
      [
        ["pending", null],
        ["running", null],
        ["done", null],
        ["done", "pending"],
        ["done", "running"],
        ["done", "done"]
      ]
    )
    assert.deepStrictEqual(
      states.map((state) => [state.invoices[0]?.status, state.invoices[0]?.receipt]),
      [
        ["paid", "none"],
        ["paid", "none"],
        ["paid", "sent"],
        ["paid", "sent"],
        ["paid", "sent"],
        ["closed", "sent"]
      ]
    )
    assert.deepStrictEqual(
      [
        states.at(-1)?.stacks[0]?.receiptFrom,
        states.at(-1)?.stacks[0]?.receiptTo,
        states.at(-1)?.stacks[0]?.followFrom,
        states.at(-1)?.stacks[0]?.followTo
      ],
      [1, 2, 4, 5]
    )
  })

  it("records a bounced receipt as an event, then flags the invoice", () => {
    // Arrange
    const paid = {
      ...getDispatchedState({ state: invoiceDemoState, command: pay("inv_1") }),
      mailer: "bounces" as const
    }
    // Act
    const last = run(paid, 5).at(-1)
    // Assert
    assert.deepStrictEqual(last?.stacks[0]?.reaction, { status: "done", attempt: 1, outcome: "failed" })
    assert.deepStrictEqual(last?.invoices[0], {
      id: "inv_1",
      customer: "Acme",
      total: 120,
      status: "flagged",
      receipt: "failed"
    })
  })

  it("retries while the mailer is down, then fails without an event", () => {
    // Arrange
    const paid = {
      ...getDispatchedState({ state: invoiceDemoState, command: pay("inv_1") }),
      mailer: "down" as const
    }
    // Act
    const states = run(paid, 6)
    // Assert
    assert.deepStrictEqual(
      states.map((state) => [state.stacks[0]?.reaction?.status, state.stacks[0]?.reaction?.attempt]),
      [
        ["pending", 0],
        ["running", 1],
        ["running", 2],
        ["running", 3],
        ["running", 4],
        ["failed", 4],
        ["failed", 4]
      ]
    )
    assert.strictEqual(states.at(-1)?.stacks[0]?.follow, null)
    assert.strictEqual(states.at(-1)?.invoices[0]?.receipt, "none")
  })

  it("returns the same state when no reaction is left to run", () => {
    // Arrange
    const state = invoiceDemoState
    // Act
    const next = getAdvancedState({ state })
    // Assert
    assert.strictEqual(next, state)
  })
})

describe("getScriptedCommand", () => {
  it("issues, pays the open invoice, then pays a paid one", () => {
    // Arrange
    const steps = [0, 1, 2]
    // Act
    const commands = steps.map((step) => getScriptedCommand({ state: invoiceDemoState, step }))
    // Assert
    assert.deepStrictEqual(commands, [{ tag: "IssueInvoice", invoiceId: "" }, pay("inv_1"), pay("inv_2")])
  })
})

describe("getTickedState", () => {
  it("only advances reactions while paused", () => {
    // Arrange
    const state = invoiceDemoState
    // Act
    const next = getTickedState({ state, playing: false, step: 0 })
    // Assert
    assert.strictEqual(next, state)
  })

  it("dispatches a scripted command on every other step while playing", () => {
    // Arrange
    const state = invoiceDemoState
    // Act
    const even = getTickedState({ state, playing: true, step: 0 })
    const odd = getTickedState({ state, playing: true, step: 1 })
    // Assert
    assert.strictEqual(even.stacks.length, 1)
    assert.strictEqual(odd, state)
  })

  it("starts over once the board is full", () => {
    // Arrange
    const issue = (state: Parameters<typeof getDispatchedState>[0]["state"]) =>
      getDispatchedState({ state, command: { tag: "IssueInvoice", invoiceId: "" } })
    const full = issue(issue(issue(issue(invoiceDemoState))))
    // Act
    const next = getTickedState({ state: full, playing: true, step: 0 })
    // Assert
    assert.deepStrictEqual(next.invoices, invoiceDemoState.invoices)
    assert.deepStrictEqual(next.stacks, [])
  })
})
