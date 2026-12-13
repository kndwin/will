import { Predicate, Redacted } from "effect"
import type { GetLoggedPayloadInputSchema } from "./redact.schema.ts"

export const getLoggedPayload = ({ payload, encoded }: typeof GetLoggedPayloadInputSchema.Type): unknown => {
  if (!Predicate.isObject(payload) || !Predicate.isObject(encoded) || Array.isArray(encoded)) {
    return encoded
  }
  const fields: Readonly<Record<string, unknown>> = payload
  return Object.fromEntries(
    Object.entries(encoded).map(([key, value]) => {
      if (Redacted.isRedacted(fields[key])) {
        return [key, "<redacted>"]
      }
      return [key, getLoggedPayload({ payload: fields[key], encoded: value })]
    })
  )
}
