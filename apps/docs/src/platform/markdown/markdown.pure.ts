import { Match } from "effect"
import { mapPageToMarkdown } from "../content/content.pure.map.ts"
import {
  notFoundDescription,
  notFoundTitle,
  redirects,
  siteDescription,
  siteTitle,
  siteUrl
} from "../app/app.constant.ts"
import { getPages } from "../app/app.pure.ts"
import { AppRoute } from "../app/app.route.ts"
import type { GetPagesInputSchema } from "../app/app.schema.ts"
import type {
  GetMarkdownPathInputSchema,
  GetNotFoundShellInputSchema,
  GetRedirectsFileInputSchema,
  GetShellFilesInputSchema
} from "./markdown.schema.ts"

export const getMarkdownPath = ({ route }: typeof GetMarkdownPathInputSchema.Type) =>
  Match.value(AppRoute.print({ ...route, search: {} })).pipe(
    Match.when("/", () => "/index.md"),
    Match.orElse((path) => `${path}.md`)
  )

export const getLlmsIndex = ({ search }: typeof GetPagesInputSchema.Type) => {
  const pages = getPages({ search })
  return (
    [
      "# Will",
      "> Commands, events and reactions for Effect: event sourcing that stays strongly consistent. Modules write commands and events instead of a repository and a service. Every event is tied back to the command that began it, events project only to tables, and reactions turn an event into new events, optionally as durable workflows.",
      `Every page is also Markdown: add .md to its address. The whole site in one file: ${siteUrl}/llms-full.txt`,
      ...[...new Set(pages.map((page) => page.group))].map((group) =>
        [
          `## ${group}`,
          ...pages
            .filter((page) => page.group === group)
            .map(
              (page) =>
                `- [${page.title}](${siteUrl}${getMarkdownPath({ route: page.route })}): ${page.content.summary}`
            )
        ].join("\n")
      )
    ].join("\n\n") + "\n"
  )
}

export const getLlmsFull = ({ search }: typeof GetPagesInputSchema.Type) =>
  getPages({ search })
    .map((page) => mapPageToMarkdown({ page: page.content }))
    .join("\n---\n\n")

export const getMarkdownFiles = ({ search }: typeof GetPagesInputSchema.Type) => [
  { path: "/llms.txt", content: getLlmsIndex({ search }) },
  { path: "/llms-full.txt", content: getLlmsFull({ search }) },
  ...getPages({ search }).map((page) => ({
    path: getMarkdownPath({ route: page.route }),
    content: mapPageToMarkdown({ page: page.content })
  }))
]

export const getPageMarkdown = ({ route }: typeof GetMarkdownPathInputSchema.Type) =>
  Match.value(getPages({ search: {} }).find((page) => page.tag === route._tag)).pipe(
    Match.when(undefined, () => undefined),
    Match.orElse((page) => mapPageToMarkdown({ page: page.content }))
  )

export const getRouteTitle = ({ route }: typeof GetMarkdownPathInputSchema.Type) =>
  Match.value(getPages({ search: {} }).find((page) => page.tag === route._tag)).pipe(
    Match.when(undefined, () => notFoundTitle),
    Match.when({ tag: "Introduction" }, () => siteTitle),
    Match.orElse((page) => `${page.title} · will`)
  )

const getAttribute = ({ text }: { readonly text: string }) =>
  text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

const getShell = ({
  shell,
  route,
  description
}: {
  readonly shell: string
  readonly route: typeof GetMarkdownPathInputSchema.Type.route
  readonly description: string
}) => {
  const title = getAttribute({ text: getRouteTitle({ route }) })
  return shell
    .replace(
      `<title>${siteTitle}</title>`,
      `<title>${title}</title>\n    <link rel="canonical" href="${siteUrl}${AppRoute.print({ ...route, search: {} })}" />`
    )
    .replaceAll(
      `content="${getAttribute({ text: siteDescription })}"`,
      `content="${getAttribute({ text: description })}"`
    )
    .replace(`<meta property="og:title" content="${siteTitle}" />`, `<meta property="og:title" content="${title}" />`)
}

export const getNotFoundShell = ({ shell }: typeof GetNotFoundShellInputSchema.Type) =>
  shell
    .replace(
      `<title>${siteTitle}</title>`,
      `<title>${notFoundTitle}</title>\n    <meta name="robots" content="noindex" />`
    )
    .replaceAll(
      `content="${getAttribute({ text: siteDescription })}"`,
      `content="${getAttribute({ text: notFoundDescription })}"`
    )
    .replace(
      `<meta property="og:title" content="${siteTitle}" />`,
      `<meta property="og:title" content="${notFoundTitle}" />`
    )

export const getRedirectsFile = ({ redirects }: typeof GetRedirectsFileInputSchema.Type) =>
  redirects.map(({ from, to }) => `${from} ${to} 301`).join("\n") + "\n"

export const getShellFiles = ({ search, shell }: typeof GetShellFilesInputSchema.Type) => {
  const pages = getPages({ search })
  return [
    {
      path: "/sitemap.xml",
      content:
        [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...pages.map((page) => `  <url><loc>${siteUrl}${AppRoute.print({ ...page.route, search: {} })}</loc></url>`),
          "</urlset>"
        ].join("\n") + "\n"
    },
    { path: "/404.html", content: getNotFoundShell({ shell }) },
    { path: "/_redirects", content: getRedirectsFile({ redirects }) },
    ...pages.map((page) => ({
      path: Match.value(AppRoute.print({ ...page.route, search: {} })).pipe(
        Match.when("/", () => "/index.html"),
        Match.orElse((path) => `${path}.html`)
      ),
      content: getShell({
        shell,
        route: page.route,
        description: Match.value(page.tag).pipe(
          Match.when("Introduction", () => siteDescription),
          Match.orElse(() => page.content.summary)
        )
      })
    }))
  ]
}
