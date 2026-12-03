import { assert, describe, it } from "@effect/vitest"
import {
  getLlmsIndex,
  getMarkdownFiles,
  getMarkdownPath,
  getPageMarkdown,
  getRouteTitle,
  getShellFiles
} from "./markdown.pure.ts"
import { AppRoute } from "../app/app.route.ts"

describe("getMarkdownPath", () => {
  it("adds .md to the page's address, without the search, and calls the introduction index.md", () => {
    // Arrange
    const routes = [AppRoute.Introduction({ search: {} }), AppRoute.Reactions({ search: { mode: "dark" } })]
    // Act
    const paths = routes.map((route) => getMarkdownPath({ route }))
    // Assert
    assert.deepStrictEqual(paths, ["/index.md", "/guide/reactions.md"])
  })
})

describe("getPageMarkdown", () => {
  it("writes the page's Markdown, and nothing for the 404", () => {
    // Arrange
    const routes = [AppRoute.Commands({ search: {} }), AppRoute.NotFound({ params: { "*": "x" }, search: {} })]
    // Act
    const markdown = routes.map((route) => getPageMarkdown({ route }))
    // Assert
    assert.isTrue(markdown[0]?.startsWith("# Commands\n\n"))
    assert.strictEqual(markdown[1], undefined)
  })
})

describe("getLlmsIndex", () => {
  it("lists each page under its section, linking to its Markdown", () => {
    // Arrange
    const heading = "## Start\n- [Introduction](https://will.kndwin.dev/index.md): "
    // Act
    const index = getLlmsIndex({ search: {} })
    // Assert
    assert.isTrue(index.startsWith("# Will\n\n> "))
    assert.include(index, heading)
    assert.include(index, "- [Reactions](https://will.kndwin.dev/guide/reactions.md): ")
  })
})

describe("getMarkdownFiles", () => {
  it("writes llms.txt, llms-full.txt and one file per page", () => {
    // Arrange
    const expected = ["/llms.txt", "/llms-full.txt", "/index.md", "/guide/get-started.md"]
    // Act
    const paths = getMarkdownFiles({ search: {} }).map((file) => file.path)
    // Assert
    assert.deepStrictEqual(paths.slice(0, 4), expected)
    assert.strictEqual(paths.length, 12)
  })
})

describe("getRouteTitle", () => {
  it("names the site on the introduction, the page elsewhere, and the 404", () => {
    // Arrange
    const routes = [
      AppRoute.Introduction({ search: {} }),
      AppRoute.Reactions({ search: {} }),
      AppRoute.NotFound({ params: { "*": "x" }, search: {} })
    ]
    // Act
    const titles = routes.map((route) => getRouteTitle({ route }))
    // Assert
    assert.deepStrictEqual(titles, [
      "will · commands, events and reactions for Effect",
      "Reactions · will",
      "Not found · will"
    ])
  })
})

describe("getShellFiles", () => {
  it("writes a sitemap, and a shell per page with its own title, description and canonical address", () => {
    // Arrange
    const shell =
      '<title>will · commands, events and reactions for Effect</title><meta name="description" content="Event sourcing for Effect that stays strongly consistent: modules write commands and events, events project only to tables, and reactions turn an event into new events." /><meta property="og:title" content="will · commands, events and reactions for Effect" />'
    // Act
    const files = getShellFiles({ search: {}, shell })
    const reactions = files.find((file) => file.path === "/guide/reactions.html")
    // Assert
    assert.deepStrictEqual(
      files.slice(0, 4).map((file) => file.path),
      ["/sitemap.xml", "/404.html", "/_redirects", "/index.html"]
    )
    assert.include(files[0]?.content, "<loc>https://will.kndwin.dev/guide/reactions</loc>")
    assert.include(reactions?.content, '<link rel="canonical" href="https://will.kndwin.dev/guide/reactions" />')
    assert.include(reactions?.content, '<meta property="og:title" content="Reactions · will" />')
    assert.notInclude(reactions?.content, "modules write commands and events")
  })
})

describe("the 404 page and redirects", () => {
  it("writes a 404 page that search engines skip, and a redirects file with no old addresses yet", () => {
    // Arrange
    const shell =
      '<title>will · commands, events and reactions for Effect</title><meta property="og:title" content="will · commands, events and reactions for Effect" />'
    // Act
    const files = getShellFiles({ search: {}, shell })
    // Assert
    assert.include(files[1]?.content, '<title>Not found · will</title>\n    <meta name="robots" content="noindex" />')
    assert.strictEqual(files[2]?.content, "\n")
  })
})
