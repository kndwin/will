import { assert, describe, it } from "@effect/vitest"
import { getPages } from "./app.pure.ts"

describe("getPages", () => {
  it("lists the introduction first, Guide first and Reference last", () => {
    // Arrange
    const search = {}
    // Act
    const areas = getPages({ search }).map((page) => page.area)
    // Assert
    assert.strictEqual(getPages({ search })[0]?.tag, "Introduction")
    assert.deepStrictEqual([...new Set(areas)], ["Guide", "Reference"])
  })

  it("keeps the search on every page's route", () => {
    // Arrange
    const search = { mode: "dark" as const }
    // Act
    const pages = getPages({ search })
    // Assert
    assert.isTrue(pages.every((page) => page.route.search.mode === "dark"))
  })
})
