import { assert, describe, it } from "@effect/vitest"
import { Option } from "effect"
import { AppRoute } from "../src/platform/app/app.route.ts"

describe("AppRoute", () => {
  it("puts every page but the introduction under its area", () => {
    // Arrange
    const routes = [
      AppRoute.Introduction({ search: {} }),
      AppRoute.GetStarted({ search: {} }),
      AppRoute.CallStacks({ search: {} }),
      AppRoute.DesignNotes({ search: { mode: "dark" } })
    ]
    // Act
    const hrefs = routes.map((route) => AppRoute.print(route))
    // Assert
    assert.deepStrictEqual(hrefs, [
      "/",
      "/guide/get-started",
      "/guide/call-stacks",
      "/reference/design-notes?mode=dark"
    ])
  })

  it("sends an unknown address to the 404", () => {
    // Arrange
    const url = "/nowhere"
    // Act
    const tag = Option.getOrUndefined(Option.map(AppRoute.parse(url), (route) => route._tag))
    // Assert
    assert.strictEqual(tag, "NotFound")
  })
})
