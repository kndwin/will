import { assert, describe, it } from "@effect/vitest"
import { Redacted } from "effect"
import { getLoggedPayload } from "./redact.pure.ts"

describe("getLoggedPayload", () => {
  it("writes a redacted field as <redacted>", () => {
    // Arrange
    const input = {
      payload: { email: "ada@example.com", password: Redacted.make("hunter2") },
      encoded: { email: "ada@example.com", password: "hunter2" }
    }
    // Act
    const logged = getLoggedPayload(input)
    // Assert
    assert.deepStrictEqual(logged, { email: "ada@example.com", password: "<redacted>" })
  })

  it("looks inside nested structs", () => {
    // Arrange
    const input = {
      payload: { login: { password: Redacted.make("hunter2") }, tags: ["a"] },
      encoded: { login: { password: "hunter2" }, tags: ["a"] }
    }
    // Act
    const logged = getLoggedPayload(input)
    // Assert
    assert.deepStrictEqual(logged, { login: { password: "<redacted>" }, tags: ["a"] })
  })

  it("leaves a payload with no redacted field as it was encoded", () => {
    // Arrange
    const input = { payload: { bookingId: "b1" }, encoded: { bookingId: "b1" } }
    // Act
    const logged = getLoggedPayload(input)
    // Assert
    assert.deepStrictEqual(logged, { bookingId: "b1" })
  })
})
