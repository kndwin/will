import { Schema } from "effect"
import { LanguageSchema } from "../ui/code-block.schema.ts"
import { StepDiagramEdgeSchema, StepDiagramNodeSchema, StepDiagramStepSchema } from "../ui/step-diagram.schema.ts"

export const TextBlockSchema = Schema.TaggedStruct("Text", { text: Schema.String })

export const CodeFileBlockSchema = Schema.Struct({
  name: Schema.String,
  code: Schema.String,
  language: LanguageSchema
})

export const CodeBlockSchema = Schema.TaggedStruct("Code", {
  title: Schema.optionalKey(Schema.String),
  code: Schema.String,
  language: LanguageSchema
})

export const FilesBlockSchema = Schema.TaggedStruct("Files", { files: Schema.Array(CodeFileBlockSchema) })

export const TableBlockSchema = Schema.TaggedStruct("Table", {
  columns: Schema.Array(Schema.String),
  rows: Schema.Array(Schema.Array(Schema.String))
})

export const CardsBlockSchema = Schema.TaggedStruct("Cards", {
  cards: Schema.Array(Schema.Struct({ title: Schema.String, label: Schema.String, text: Schema.String }))
})

export const ApiEntrySchema = Schema.Struct({
  name: Schema.String,
  signature: Schema.optionalKey(Schema.String),
  text: Schema.String,
  example: Schema.optionalKey(Schema.String),
  language: Schema.optionalKey(LanguageSchema)
})

export const ApiBlockSchema = Schema.TaggedStruct("Api", { entries: Schema.Array(ApiEntrySchema) })

export const DiagramBlockSchema = Schema.TaggedStruct("Diagram", {
  title: Schema.String,
  idle: Schema.String,
  width: Schema.Number,
  height: Schema.Number,
  nodes: Schema.Array(StepDiagramNodeSchema),
  edges: Schema.Array(StepDiagramEdgeSchema),
  steps: Schema.Array(StepDiagramStepSchema)
})

export const BlockSchema = Schema.Union([
  TextBlockSchema,
  CodeBlockSchema,
  FilesBlockSchema,
  TableBlockSchema,
  CardsBlockSchema,
  ApiBlockSchema,
  DiagramBlockSchema
])

export const ContentSectionSchema = Schema.Struct({
  heading: Schema.String,
  blocks: Schema.Array(BlockSchema)
})

export const PageSchema = Schema.Struct({
  title: Schema.String,
  summary: Schema.String,
  sections: Schema.Array(ContentSectionSchema)
})

export const MapFilesToCodeInputSchema = Schema.Struct({ files: Schema.Array(CodeFileBlockSchema) })

export const MapBlockToMarkdownInputSchema = Schema.Struct({ block: BlockSchema })

export const MapPageToMarkdownInputSchema = Schema.Struct({ page: PageSchema })
