import type { Html } from "@effect/ui/html"
import { Match } from "effect"
import { CodeBlock } from "../ui/code-block.ts"
import { Grid } from "../ui/grid.ts"
import { Section } from "../ui/section.ts"
import { StepDiagram } from "../ui/step-diagram.ts"
import { VStack } from "../ui/stack.ts"
import { Text } from "../ui/text.ts"
import { mapFilesToCode } from "./content.pure.map.ts"
import type { ApiEntrySchema, BlockSchema, ContentSectionSchema, PageSchema } from "./content.schema.ts"

const cellStyle = "padding: 8px 12px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--gray-5);"

const Table = <Msg>(h: Html.H<Msg>, columns: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string>>) =>
  Section(h.div, { surface: "card", pad: "0" })
    .attr("style", "overflow-x: auto;")
    .children(
      h.table
        .attr("style", "width: 100%; border-collapse: collapse;")
        .children(
          h.thead.children(
            h.tr.children(
              ...columns.map((column) =>
                Text(h.th, { size: "1", weight: "semibold", tone: "muted" }).attr("style", cellStyle).children(column)
              )
            )
          ),
          h.tbody.children(
            ...rows.map((row) =>
              h.tr.children(...row.map((cell) => Text(h.td, { size: "2" }).attr("style", cellStyle).children(cell)))
            )
          )
        )
    )

const ApiEntry = <Msg>(h: Html.H<Msg>, key: string, entry: typeof ApiEntrySchema.Type, index: number) =>
  VStack(h.div, { gap: "2" })
    .attr(
      "style",
      Match.value(index).pipe(
        Match.when(0, () => "padding: 16px 20px;"),
        Match.orElse(() => "padding: 16px 20px; border-top: 1px solid var(--gray-5);")
      )
    )
    .children(
      Text(h.div, { size: "2", weight: "semibold", mono: true }).children(entry.name),
      ...Match.value(entry.signature).pipe(
        Match.when(undefined, () => []),
        Match.orElse((signature) => [
          Text(h.pre, { size: "1", tone: "muted", mono: true })
            .attr("style", "margin: 0; white-space: pre-wrap; overflow-wrap: anywhere;")
            .children(signature)
        ])
      ),
      Text(h.p, { size: "2", tone: "muted" }).attr("style", "line-height: 1.6; margin: 0;").children(entry.text),
      ...Match.value(entry.example).pipe(
        Match.when(undefined, () => []),
        Match.orElse((code) => [CodeBlock(h, { key: `${key}-${index}`, code, language: entry.language ?? "ts" })])
      )
    )

export const ContentBlock = <Msg>(h: Html.H<Msg>, key: string, block: typeof BlockSchema.Type) =>
  Match.value(block).pipe(
    Match.tagsExhaustive({
      Text: ({ text }) => Text(h.p, { size: "3", tone: "muted" }).attr("style", "line-height: 1.65;").children(text),
      Code: ({ title, code, language }) => CodeBlock(h, { key, code, language, title }),
      Files: ({ files }) =>
        VStack(h.div, { gap: "3" }).children(
          ...mapFilesToCode({ files }).map(({ code, language }, index) =>
            CodeBlock(h, { key: `${key}-${index}`, code, language })
          )
        ),
      Table: ({ columns, rows }) => Table(h, columns, rows),
      Api: ({ entries }) =>
        Section(h.div, { surface: "card", pad: "0" }).children(
          ...entries.map((entry, index) => ApiEntry(h, key, entry, index))
        ),
      Cards: ({ cards }) =>
        Grid(h.div, { columns: "3", gap: "3", stack: true }).children(
          ...cards.map((card) =>
            Section(h.div, { surface: "card", pad: "4", gap: "2" }).children(
              Text(h.span, { size: "1", tone: "accent", mono: true }).children(card.label),
              Text(h.h3, { size: "4", weight: "semibold" }).children(card.title),
              Text(h.p, { size: "2", tone: "muted" }).attr("style", "line-height: 1.6;").children(card.text)
            )
          )
        ),
      Diagram: (diagram) =>
        StepDiagram(h, {
          key,
          title: diagram.title,
          idle: diagram.idle,
          width: diagram.width,
          height: diagram.height,
          nodes: diagram.nodes,
          edges: diagram.edges,
          steps: diagram.steps
        })
    })
  )

export const ContentSection = <Msg>(h: Html.H<Msg>, key: string, section: typeof ContentSectionSchema.Type) =>
  VStack(h.section, { gap: "3" }).children(
    Text(h.h2, { size: "5", weight: "semibold" }).children(section.heading),
    ...section.blocks.map((block, index) => ContentBlock(h, `${key}-${index}`, block))
  )

export const ContentPage = <Msg>(h: Html.H<Msg>, key: string, page: typeof PageSchema.Type) =>
  VStack(h.article, { gap: "8" }).children(
    VStack(h.header, { gap: "2" }).children(
      Text(h.h1, { size: "6", weight: "semibold" }).children(page.title),
      Text(h.p, { size: "3", tone: "muted" }).children(page.summary)
    ),
    ...page.sections.map((section, index) => ContentSection(h, `${key}-${index}`, section))
  )
