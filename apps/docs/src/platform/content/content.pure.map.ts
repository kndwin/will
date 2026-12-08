import { Match } from "effect"
import type {
  MapBlockToMarkdownInputSchema,
  MapFilesToCodeInputSchema,
  MapPageToMarkdownInputSchema
} from "./content.schema.ts"

const getHeader = ({ name, language }: { readonly name: string; readonly language: string }) =>
  Match.value(language).pipe(
    Match.when("sql", () => `-- ${name}`),
    Match.when("shell", () => `# ${name}`),
    Match.when("plain", () => name),
    Match.orElse(() => `// ${name}`)
  )

export const mapFilesToCode = ({ files }: typeof MapFilesToCodeInputSchema.Type) =>
  files
    .reduce<Array<{ readonly language: (typeof files)[number]["language"]; readonly parts: Array<string> }>>(
      (groups, file) => {
        const part = `${getHeader({ name: file.name, language: file.language })}\n${file.code}`
        const last = groups.at(-1)
        if (last !== undefined && last.language === file.language) {
          last.parts.push(part)
          return groups
        }
        groups.push({ language: file.language, parts: [part] })
        return groups
      },
      []
    )
    .map(({ language, parts }) => ({ language, code: parts.join("\n\n") }))

const getFence = ({ code }: { readonly code: string }) =>
  "`".repeat(Math.max(3, ...[...code.matchAll(/`+/g)].map((match) => match[0].length + 1)))

const getInfo = ({ language, title }: { readonly language: string; readonly title: string | undefined }) =>
  [
    Match.value(language).pipe(
      Match.when("shell", () => "bash"),
      Match.when("plain", () => "text"),
      Match.orElse(() => language)
    ),
    ...Match.value(title).pipe(
      Match.when(undefined, () => []),
      Match.orElse((name) => [`title="${name}"`])
    )
  ].join(" ")

const getCodeMarkdown = ({
  code,
  language,
  title
}: {
  readonly code: string
  readonly language: string
  readonly title?: string | undefined
}) => {
  const fence = getFence({ code })
  return `${fence}${getInfo({ language, title })}\n${code.trimEnd()}\n${fence}`
}

const getCell = ({ text }: { readonly text: string }) => text.replaceAll("|", "\\|").replaceAll("\n", " ")

const getTableMarkdown = ({
  columns,
  rows
}: {
  readonly columns: ReadonlyArray<string>
  readonly rows: ReadonlyArray<ReadonlyArray<string>>
}) =>
  [
    `| ${columns.map((text) => getCell({ text })).join(" | ")} |`,
    `| ${columns.map(() => ":--").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map((text) => getCell({ text })).join(" | ")} |`)
  ].join("\n")

export const mapBlockToMarkdown = ({ block }: typeof MapBlockToMarkdownInputSchema.Type): string =>
  Match.value(block).pipe(
    Match.tagsExhaustive({
      Text: (text) => text.text,
      Code: (code) => getCodeMarkdown({ code: code.code, language: code.language, title: code.title }),
      Files: ({ files }) =>
        files
          .map((file) => getCodeMarkdown({ code: file.code, language: file.language, title: file.name }))
          .join("\n\n"),
      Table: ({ columns, rows }) => getTableMarkdown({ columns, rows }),
      Cards: ({ cards }) => cards.map((card) => `- **${card.title}** (\`${card.label}\`): ${card.text}`).join("\n"),
      Api: ({ entries }) =>
        entries
          .map((entry) =>
            [
              `### \`${entry.name}\``,
              ...Match.value(entry.signature).pipe(
                Match.when(undefined, () => []),
                Match.orElse((signature) => [getCodeMarkdown({ code: signature, language: "ts" })])
              ),
              entry.text,
              ...Match.value(entry.example).pipe(
                Match.when(undefined, () => []),
                Match.orElse((example) => [getCodeMarkdown({ code: example, language: entry.language ?? "ts" })])
              )
            ].join("\n\n")
          )
          .join("\n\n"),
      Diagram: ({ title, idle, steps }) =>
        [`**${title}**`, `0. ${idle}`, ...steps.map((step, index) => `${index + 1}. ${step.caption}`)].join("\n")
    })
  )

export const mapPageToMarkdown = ({ page }: typeof MapPageToMarkdownInputSchema.Type): string =>
  [
    `# ${page.title}`,
    page.summary,
    ...page.sections.map((section) =>
      [`## ${section.heading}`, ...section.blocks.map((block) => mapBlockToMarkdown({ block }))].join("\n\n")
    )
  ].join("\n\n") + "\n"
