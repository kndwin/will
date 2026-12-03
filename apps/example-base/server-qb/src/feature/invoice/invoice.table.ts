import { Column, Table } from "effect-qb"

export const InvoiceTable = Table.make("invoices", {
  id: Column.text().pipe(Column.primaryKey),
  customer: Column.text(),
  total: Column.int(),
  status: Column.text(),
  receipt: Column.text()
})
