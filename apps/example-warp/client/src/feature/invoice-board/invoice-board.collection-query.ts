import * as CollectionQuery from "@warp/client/collection-query"

export const RowsCollectionQuery = <Row extends { readonly id: string }>({
  rows
}: {
  readonly rows: CollectionQuery.Source<Row>
}) =>
  CollectionQuery.from({ row: rows }).pipe(
    CollectionQuery.orderBy(({ row }) => [row.id]),
    CollectionQuery.select(({ row }) => row)
  )
