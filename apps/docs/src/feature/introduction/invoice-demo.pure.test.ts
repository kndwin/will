import { assert, describe, it } from "@effect/vitest"
import { getAdvancedState, getDispatchedState, getScriptedCommand, getTickedState } from "./invoice-demo.pure.ts"

const invoiceDemoState = {
  invoices: [
    { id: "inv_1", customer: "Acme", total: 120, status: "open" as const, receipt: "none" as const },
    { id: "inv_2", customer: "Globex", total: 80, status: "paid" as const, receipt: "sent" as const }
  ],
  stacks: [],
  seq: 1,
  mailer: true,
  touched: null,
  rev: 0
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
      reaction: null
    })
  })

  it("pays an open invoice in the same step that queues its receipt", () => {
    // Arrange
    const command = pay("inv_1")
    // Act
    const state = getDispatchedState({ state: invoiceDemoState, command })
    // Assert
    assert.strictEqual(state.invoices[0]?.status, "paid")
    assert.deepStrictEqual(state.stacks[0]?.reaction, { status: "pending", attempt: 0 })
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

describe("getAdvancedState", () => {
  it("runs a pending reaction, then marks the receipt sent", () => {
    // Arrange
    const paid = getDispatchedState({ state: invoiceDemoState, command: pay("inv_1") })
    // Act
    const running = getAdvancedState({ state: paid })
    const done = getAdvancedState({ state: running })
    // Assert
    assert.deepStrictEqual(running.stacks[0]?.reaction, { status: "running", attempt: 1 })
    assert.strictEqual(running.invoices[0]?.receipt, "none")
    assert.deepStrictEqual(done.stacks[0]?.reaction, { status: "done", attempt: 1 })
    assert.strictEqual(done.invoices[0]?.receipt, "sent")
  })

  it("retries while the mailer is down, then fails", () => {
    // Arrange
    const paid = { ...getDispatchedState({ state: invoiceDemoState, command: pay("inv_1") }), mailer: false }
    // Act
    const states = [1, 2, 3, 4, 5].reduce((all) => [...all, getAdvancedState({ state: all.at(-1) ?? paid })], [paid])
    // Assert
    assert.deepStrictEqual(
      states.map((state) => state.stacks[0]?.reaction),
      [
        { status: "pending", attempt: 0 },
        { status: "running", attempt: 1 },
        { status: "running", attempt: 2 },
        { status: "running", attempt: 3 },
        { status: "running", attempt: 4 },
        { status: "failed", attempt: 4 }
      ]
    )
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
