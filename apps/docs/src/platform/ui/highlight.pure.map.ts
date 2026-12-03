import { Match } from "effect"
import type { MapCodeToHighlightTokensInput, HighlightToken, TokenKind } from "./code-block.schema.ts"
const pattern = new RegExp(
  [
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/.source,
    /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)/.source,
    /\b(import|from|export|const|let|default|return|type|interface|as|new|typeof|readonly|extends|true|false|null|undefined)\b/
      .source,
    /\b(\d+(?:\.\d+)?)\b/.source,
    /\b([A-Z][A-Za-z0-9]*)\b/.source,
    /\b([a-z_$][\w$]*)(?=\s*\()/.source
  ].join("|"),
  "g"
)
const kinds = ["comment", "string", "keyword", "number", "type", "call"] as const

const shell = new RegExp(
  [
    /(#[^\n]*)/.source,
    /("(?:[^"\\\n]|\\.)*"|'[^'\n]*')/.source,
    /(?:^|(?<=[;&|]\s*))\b(pnpm|npm|npx|git|cd|node|bun|yarn)\b/.source,
    /(\s--?[\w-]+)/.source
  ].join("|"),
  "gm"
)
const shellKinds = ["comment", "string", "keyword", "number"] as const

const sqlKeywords = [
  "select", "from", "where", "and", "or", "not", "in", "is", "null", "as", "on", "join", "left", "inner", "insert",
  "into", "values", "update", "set", "delete", "returning", "create", "table", "primary", "key", "references",
  "default", "unique", "index", "if", "exists", "drop", "alter", "add", "column", "with", "order", "by", "limit",
  "group", "having", "distinct", "union", "all", "case", "when", "then", "else", "end", "true", "false", "like",
  "trigger", "after", "before", "for", "each", "row", "begin", "commit", "constraint", "foreign", "cascade", "check",
  "text", "varchar", "integer", "int", "bigint", "boolean", "tinyint", "json", "jsonb", "timestamp", "nullable"
]
const sql = new RegExp(
  [
    /(--[^\n]*|\/\*[\s\S]*?\*\/)/.source,
    /('(?:[^'\n]|'')*'|"[^"\n]*"|`[^`\n]*`)/.source,
    `\\b(${sqlKeywords.join("|")})\\b`,
    /\b(\d+(?:\.\d+)?)\b/.source,
    /((?<!:):[A-Za-z_]\w*|\$\d+|\?)/.source,
    /\b([a-z_][\w]*)(?=\s*\()/.source
  ].join("|"),
  "gi"
)
const sqlKinds = ["comment", "string", "keyword", "number", "type", "call"] as const

export const mapCodeToHighlightTokens = ({
  code,
  language = "ts"
}: MapCodeToHighlightTokensInput): ReadonlyArray<HighlightToken> => {
  if (language === "plain") return [["plain", code]]
  const out: Array<HighlightToken> = []
  let last = 0
  const [re, names]: readonly [RegExp, ReadonlyArray<TokenKind>] = Match.value(language).pipe(
    Match.when("shell", () => [shell, shellKinds] as const),
    Match.when("sql", () => [sql, sqlKinds] as const),
    Match.orElse(() => [pattern, kinds] as const)
  )
  for (const m of code.matchAll(re)) {
    if (m[0] === "") continue
    if (m.index > last) out.push(["plain", code.slice(last, m.index)])
    const group = m.slice(1).findIndex((g) => g !== undefined)
    out.push([names[group] ?? "plain", m[0]])
    last = m.index + m[0].length
  }
  if (last < code.length) out.push(["plain", code.slice(last)])
  return out
}
