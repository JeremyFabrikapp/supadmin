export interface QueryResult {
  rows: any[]
  error: string | null
  affectedRows?: number
  executionTime?: number // in milliseconds
}

export interface QueryHistoryItem {
  id: string
  query: string
  timestamp: number
  favorite: boolean
  name?: string // Optional name for saved queries
}

export interface SQLError {
  message: string
  details?: string
  hint?: string
  code?: string
}

export interface QueryState {
  query: string
  results: QueryResult | null
  isLoading: boolean
  error: SQLError | null
}
