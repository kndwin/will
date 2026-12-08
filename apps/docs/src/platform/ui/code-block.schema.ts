import { UiSchema } from "@effect/ui"
import { Schema } from "effect"

export const LanguageSchema = Schema.Literals(["ts", "shell", "sql", "plain"])
export type Language = typeof LanguageSchema.Type

export const TokenKindSchema = Schema.Literals(["comment", "string", "keyword", "number", "type", "call", "plain"])
export type TokenKind = typeof TokenKindSchema.Type

export const HighlightTokenSchema = Schema.Tuple([TokenKindSchema, Schema.String])
export type HighlightToken = typeof HighlightTokenSchema.Type

export const MapCodeToHighlightTokensInputSchema = Schema.Struct({
  code: Schema.String,
  language: Schema.optionalKey(LanguageSchema)
})
export type MapCodeToHighlightTokensInput = typeof MapCodeToHighlightTokensInputSchema.Type

export const LineMarkSchema = Schema.Literals(["added", "removed", "highlighted"])
export type LineMark = typeof LineMarkSchema.Type

export const CodeFileSchema = Schema.Struct({
  name: Schema.String,
  code: Schema.String,
  language: Schema.optional(LanguageSchema)
})
export type CodeFile = typeof CodeFileSchema.Type

export const CodeBlockOptionsSchema = Schema.Struct({
  code: Schema.String,
  files: Schema.optional(Schema.Array(CodeFileSchema)),
  title: Schema.optional(Schema.String),
  language: Schema.optional(LanguageSchema),
  lineNumbers: Schema.optional(Schema.Boolean),
  startLine: Schema.optional(Schema.Number),
  marks: Schema.optional(Schema.Record(Schema.String, LineMarkSchema)),
  wrap: Schema.optional(Schema.Boolean),
  copy: Schema.optional(Schema.Boolean),
  collapsible: Schema.optional(Schema.Boolean),
  key: Schema.optional(Schema.String),
  class: Schema.optional(Schema.String)
})
export type CodeBlockOptions = typeof CodeBlockOptionsSchema.Type

export const CodeBlockMessageSchema = UiSchema.TaggedEnum({
  PressedCopy: {},
  Copied: {},
  CopyFailed: {},
  ClearedCopied: {},
  PressedExpand: {},
  PressedFile: { index: Schema.Number }
})
export type CodeBlockMessage = typeof CodeBlockMessageSchema.Type

export const CodeBlockClassesSchema = Schema.Struct({
  root: Schema.String,
  header: Schema.String,
  title: Schema.String,
  tabs: Schema.String,
  tab: Schema.String,
  copy: Schema.String,
  content: Schema.String,
  scroll: Schema.String,
  viewport: Schema.String,
  scrollbar: Schema.String,
  thumb: Schema.String,
  expand: Schema.String,
  expandButton: Schema.String,
  line: Schema.String,
  lineNumber: Schema.String,
  token: Schema.String
})

export const CodeBlockPropsSchema = Schema.Struct({
  code: Schema.String,
  files: Schema.optional(Schema.Array(CodeFileSchema)),
  title: Schema.optional(Schema.String),
  language: Schema.optional(LanguageSchema),
  lineNumbers: Schema.optional(Schema.Boolean),
  startLine: Schema.optional(Schema.Number),
  marks: Schema.optional(Schema.Record(Schema.String, LineMarkSchema)),
  wrap: Schema.optional(Schema.Boolean),
  copy: Schema.optional(Schema.Boolean),
  collapsible: Schema.optional(Schema.Boolean),
  extraClass: Schema.optional(Schema.String),
  classes: CodeBlockClassesSchema
})

export const CodeBlockModelSchema = Schema.Struct({
  copied: Schema.Boolean,
  expanded: Schema.Boolean,
  file: Schema.Number
})
