import { assert, describe, it } from "@effect/vitest"
import { globSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dirname, "../../..")

describe("package exports", () => {
  it("names every export in kebab-case", () => {
    // Arrange
    const manifests = globSync(["packages/*/package.json", "apps/*/*/package.json"], { cwd: root })
    // Act
    const offending = manifests.flatMap((manifest) =>
      Object.keys(JSON.parse(readFileSync(join(root, manifest), "utf8")).exports ?? {})
        .filter((name) => !/^\.\/[a-z0-9]+(-[a-z0-9]+)*$/.test(name))
        .map((name) => `${manifest}: ${name}`)
    )
    // Assert
    assert.deepStrictEqual(offending, [])
  })
})
