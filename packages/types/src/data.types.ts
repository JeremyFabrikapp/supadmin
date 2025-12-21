/**
 * Types pour la manipulation des données (CRUD)
 */

export type ColumnValue = string | number | boolean | null | object | Array<any>

export interface DataRow {
  [columnName: string]: ColumnValue
}

export interface SortState {
  column: string
  direction: "asc" | "desc"
}

export interface PaginationState {
  pageIndex: number
  pageSize: number
}

export interface FilterState {
  column: string
  operator: FilterOperator
  value: any
}

export type FilterOperator =
  | "eq"
  | "neq"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "like"
  | "ilike"
  | "is"
  | "in"
  | "cs"
  | "cd"

export interface TableDataState {
  rows: DataRow[]
  totalCount: number
  isLoading: boolean
  error: string | null
  sort: SortState | null
  pagination: PaginationState
  filters: FilterState[]
}

export interface CRUDOperations {
  createRow: (data: DataRow) => Promise<any>
  updateRow: (id: string | number, data: Partial<DataRow>) => Promise<any>
  deleteRow: (id: string | number) => Promise<any>
}
