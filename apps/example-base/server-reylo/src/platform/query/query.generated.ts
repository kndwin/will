// Written by `reylo generate typescript` from ../../**/*.sql: edit the queries and run it again, never this file.
import * as reylo from "reylo";
import type { Query } from "reylo";

/**
 * ```sql
 * insert into invoices (id, customer, total, status, receipt)
 * values (:invoiceId, :customer, :total, 'open', 'none')
 * ```
 */
export const insertInvoice = reylo.defineSqliteQuery({
  sql: "insert into invoices (id, customer, total, status, receipt)\nvalues (:invoiceId, :customer, :total, 'open', 'none')\n",
  params: ["invoiceId","customer","total"],
  cardinality: "none",
  text: "insert into invoices (id, customer, total, status, receipt)\nvalues (?, ?, ?, 'open', 'none')",
  order: ["invoiceId","customer","total"],
  inputs: {"invoiceId":{"type":{"kind":"text","encoding":"UTF-8","ill_formed":true},"nullable":false},"customer":{"type":{"kind":"text","encoding":"UTF-8","ill_formed":true},"nullable":false},"total":{"type":{"kind":"integer","bits":64},"nullable":false}},
  columns: [],
  source: "src/feature/invoice/insert-invoice.sql",
  sqlcommenter: true,
  jsonSchema: {"input":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object","properties":{"invoiceId":{"type":"string"},"customer":{"type":"string"},"total":{"type":"integer","format":"int64"}},"required":["invoiceId","customer","total"],"additionalProperties":false},"output":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"null"}},
}) as Query<{ invoiceId: string; customer: string; total: number }, never, "none", "sqlite", import("reylo").SqliteQueryError<{
  "SQLITE_CONSTRAINT": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
  "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
  "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "invoices" };
  "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "invoices" };
}>> & {
  readonly source: string;
  readonly "~standard": { readonly query: { readonly columns: readonly [] } };
};
export declare namespace insertInvoice {
  type Params = { invoiceId: string; customer: string; total: number };
  type Row = never;
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "invoices" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "invoices" };
  }>;
}

/**
 * ```sql
 * select id
 * from invoices
 * where id = :invoiceId
 * ```
 */
export const invoiceById = reylo.defineSqliteQuery({
  sql: "select id\nfrom invoices\nwhere id = :invoiceId\n",
  params: ["invoiceId"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "select id\nfrom invoices\nwhere id = ?",
  order: ["invoiceId"],
  inputs: {"invoiceId":{"type":{"kind":"text","encoding":"UTF-8","ill_formed":true},"nullable":false}},
  columns: [["id","text"]],
  row: (v) => ({ "id": v[0] }),
  source: "src/feature/invoice/invoice-by-id.sql",
  sqlcommenter: true,
  jsonSchema: {"input":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object","properties":{"invoiceId":{"type":"string"}},"required":["invoiceId"],"additionalProperties":false},"output":{"$schema":"https://json-schema.org/draft/2020-12/schema","anyOf":[{"type":"object","properties":{"id":{"type":"string"}},"required":["id"]},{"type":"null"}]}},
}) as Query<{ invoiceId: string }, { id: string }, "maybeOne", "sqlite", import("reylo").SqliteQueryError<{}>> & {
  readonly source: string;
  readonly "~standard": { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): string }] } };
};
export declare namespace invoiceById {
  type Params = { invoiceId: string };
  type Row = { id: string };
  type QueryError = import("reylo").SqliteQueryError<{}>;
}

/**
 * ```sql
 * select id, customer, total, status, receipt
 * from invoices
 * order by id
 * ```
 */
export const invoices = reylo.defineSqliteQuery({
  sql: "select id, customer, total, status, receipt\nfrom invoices\norder by id\n",
  params: [],
  cardinality: "many",
  readOnly: true,
  text: "select id, customer, total, status, receipt\nfrom invoices\norder by id",
  order: [],
  inputs: {},
  columns: [["id","text"],["customer","text"],["total","int"],["status","text"],["receipt","text"]],
  row: (v) => ({ "id": v[0], "customer": v[1], "total": v[2], "status": v[3], "receipt": v[4] }),
  source: "src/feature/invoice/invoices.sql",
  sqlcommenter: true,
  jsonSchema: {"input":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object","properties":{},"required":[],"additionalProperties":false},"output":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"array","items":{"type":"object","properties":{"id":{"type":"string"},"customer":{"type":"string"},"total":{"type":"integer","format":"int64"},"status":{"type":"string"},"receipt":{"type":"string"}},"required":["id","customer","total","status","receipt"]}}},
}) as Query<Record<never, never>, { id: string; customer: string; total: number; status: string; receipt: string }, "many", "sqlite", import("reylo").SqliteQueryError<{}>> & {
  readonly source: string;
  readonly "~standard": { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "customer"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "total"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "status"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "receipt"; decode(value: string | number | bigint | Uint8Array): string }] } };
};
export declare namespace invoices {
  type Params = Record<never, never>;
  type Row = { id: string; customer: string; total: number; status: string; receipt: string };
  type QueryError = import("reylo").SqliteQueryError<{}>;
}

/**
 * ```sql
 * update invoices
 * set status = 'paid'
 * where id = :invoiceId
 * ```
 */
export const markInvoicePaid = reylo.defineSqliteQuery({
  sql: "update invoices\nset status = 'paid'\nwhere id = :invoiceId\n",
  params: ["invoiceId"],
  cardinality: "none",
  text: "update invoices\nset status = 'paid'\nwhere id = ?",
  order: ["invoiceId"],
  inputs: {"invoiceId":{"type":{"kind":"text","encoding":"UTF-8","ill_formed":true},"nullable":false}},
  columns: [],
  source: "src/feature/invoice/mark-invoice-paid.sql",
  sqlcommenter: true,
  jsonSchema: {"input":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object","properties":{"invoiceId":{"type":"string"}},"required":["invoiceId"],"additionalProperties":false},"output":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"null"}},
}) as Query<{ invoiceId: string }, never, "none", "sqlite", import("reylo").SqliteQueryError<{
  "SQLITE_CONSTRAINT": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
  "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
  "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "invoices" };
  "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "invoices" };
}>> & {
  readonly source: string;
  readonly "~standard": { readonly query: { readonly columns: readonly [] } };
};
export declare namespace markInvoicePaid {
  type Params = { invoiceId: string };
  type Row = never;
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "invoices" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "invoices" };
  }>;
}

/**
 * ```sql
 * update invoices
 * set receipt = 'failed'
 * where id = :invoiceId
 * ```
 */
export const markReceiptFailed = reylo.defineSqliteQuery({
  sql: "update invoices\nset receipt = 'failed'\nwhere id = :invoiceId\n",
  params: ["invoiceId"],
  cardinality: "none",
  text: "update invoices\nset receipt = 'failed'\nwhere id = ?",
  order: ["invoiceId"],
  inputs: {"invoiceId":{"type":{"kind":"text","encoding":"UTF-8","ill_formed":true},"nullable":false}},
  columns: [],
  source: "src/feature/invoice/mark-receipt-failed.sql",
  sqlcommenter: true,
  jsonSchema: {"input":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object","properties":{"invoiceId":{"type":"string"}},"required":["invoiceId"],"additionalProperties":false},"output":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"null"}},
}) as Query<{ invoiceId: string }, never, "none", "sqlite", import("reylo").SqliteQueryError<{
  "SQLITE_CONSTRAINT": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
  "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
  "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "invoices" };
  "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "invoices" };
}>> & {
  readonly source: string;
  readonly "~standard": { readonly query: { readonly columns: readonly [] } };
};
export declare namespace markReceiptFailed {
  type Params = { invoiceId: string };
  type Row = never;
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "invoices" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "invoices" };
  }>;
}

/**
 * ```sql
 * update invoices
 * set receipt = 'sent'
 * where id = :invoiceId
 * ```
 */
export const markReceiptSent = reylo.defineSqliteQuery({
  sql: "update invoices\nset receipt = 'sent'\nwhere id = :invoiceId\n",
  params: ["invoiceId"],
  cardinality: "none",
  text: "update invoices\nset receipt = 'sent'\nwhere id = ?",
  order: ["invoiceId"],
  inputs: {"invoiceId":{"type":{"kind":"text","encoding":"UTF-8","ill_formed":true},"nullable":false}},
  columns: [],
  source: "src/feature/invoice/mark-receipt-sent.sql",
  sqlcommenter: true,
  jsonSchema: {"input":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object","properties":{"invoiceId":{"type":"string"}},"required":["invoiceId"],"additionalProperties":false},"output":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"null"}},
}) as Query<{ invoiceId: string }, never, "none", "sqlite", import("reylo").SqliteQueryError<{
  "SQLITE_CONSTRAINT": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
  "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
  "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "invoices" };
  "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "invoices" };
}>> & {
  readonly source: string;
  readonly "~standard": { readonly query: { readonly columns: readonly [] } };
};
export declare namespace markReceiptSent {
  type Params = { invoiceId: string };
  type Row = never;
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["customer"] | readonly ["id"] | readonly ["receipt"] | readonly ["status"] | readonly ["total"]; table: "invoices" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "invoices" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "invoices" };
  }>;
}

/**
 * ```sql
 * select total
 * from invoices
 * where id = :invoiceId and status = 'open'
 * ```
 */
export const openInvoice = reylo.defineSqliteQuery({
  sql: "select total\nfrom invoices\nwhere id = :invoiceId and status = 'open'\n",
  params: ["invoiceId"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "select total\nfrom invoices\nwhere id = ? and status = 'open'",
  order: ["invoiceId"],
  inputs: {"invoiceId":{"type":{"kind":"text","encoding":"UTF-8","ill_formed":true},"nullable":false}},
  columns: [["total","int"]],
  row: (v) => ({ "total": v[0] }),
  source: "src/feature/invoice/open-invoice.sql",
  sqlcommenter: true,
  jsonSchema: {"input":{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"object","properties":{"invoiceId":{"type":"string"}},"required":["invoiceId"],"additionalProperties":false},"output":{"$schema":"https://json-schema.org/draft/2020-12/schema","anyOf":[{"type":"object","properties":{"total":{"type":"integer","format":"int64"}},"required":["total"]},{"type":"null"}]}},
}) as Query<{ invoiceId: string }, { total: number }, "maybeOne", "sqlite", import("reylo").SqliteQueryError<{}>> & {
  readonly source: string;
  readonly "~standard": { readonly query: { readonly columns: readonly [{ readonly name: "total"; decode(value: string | number | bigint | Uint8Array): number }] } };
};
export declare namespace openInvoice {
  type Params = { invoiceId: string };
  type Row = { total: number };
  type QueryError = import("reylo").SqliteQueryError<{}>;
}
