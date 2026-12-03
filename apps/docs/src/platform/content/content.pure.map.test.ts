import { assert, describe, it } from "@effect/vitest"
import { mapBlockToMarkdown, mapFilesToCode, mapPageToMarkdown } from "./content.pure.map.ts"

describe("mapFilesToCode", () => {
  it("joins files of one language into one block, each under its name", () => {
    // Arrange
    const files = [
      { name: "a.ts", code: "const a = 1", language: "ts" as const },
      { name: "b.ts", code: "const b = 2", language: "ts" as const }
    ]
    // Act
    const blocks = mapFilesToCode({ files })
    // Assert
    assert.deepStrictEqual(blocks, [{ language: "ts", code: "// a.ts\nconst a = 1\n\n// b.ts\nconst b = 2" }])
  })

  it("starts a new block when the language changes, with that language's comment", () => {
    // Arrange
    const files = [
      { name: "schema.sql", code: "select 1", language: "sql" as const },
      { name: "source.ts", code: "make()", language: "ts" as const }
    ]
    // Act
    const blocks = mapFilesToCode({ files })
    // Assert
    assert.deepStrictEqual(blocks, [
      { language: "sql", code: "-- schema.sql\nselect 1" },
      { language: "ts", code: "// source.ts\nmake()" }
    ])
  })
})

describe("mapBlockToMarkdown", () => {
  it("fences code with its language and title, and longer than any fence inside it", () => {
    // Arrange
    const block = { _tag: "Code" as const, title: "run.sh", code: "echo ```", language: "shell" as const }
    // Act
    const markdown = mapBlockToMarkdown({ block })
    // Assert
    assert.strictEqual(markdown, '````bash title="run.sh"\necho ```\n````')
  })

  it("writes a table, escaping pipes in its cells", () => {
    // Arrange
    const block = { _tag: "Table" as const, columns: ["name", "type"], rows: [["key", "a | b"]] }
    // Act
    const markdown = mapBlockToMarkdown({ block })
    // Assert
    assert.strictEqual(markdown, "| name | type |\n| :-- | :-- |\n| key | a \\| b |")
  })
})

describe("mapPageToMarkdown", () => {
  it("writes the title, the summary and each section under its heading", () => {
    // Arrange
    const page = {
      title: "Commands",
      summary: "A request.",
      sections: [{ heading: "Payload", blocks: [{ _tag: "Text" as const, text: "Keys." }] }]
    }
    // Act
    const markdown = mapPageToMarkdown({ page })
    // Assert
    assert.strictEqual(markdown, "# Commands\n\nA request.\n\n## Payload\n\nKeys.\n")
  })
})
