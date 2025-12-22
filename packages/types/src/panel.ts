// Display types for different kinds of panels
export type VizType =
  | "bar"
  | "line"
  | "pie"
  | "area"
  | "metric"
  | "table"
  | "action"

// Source types - what data source the panel uses
export type SourceType = "view" | "function" | "table" | "query"

// Date range options for filtering
export type DateRangeType = "24h" | "7d" | "30d" | "90d" | "custom"

// Configuration for visualizations
export interface VizConfig {
  // Chart Configuration
  xAxisKey?: string // Column for X Axis (e.g., 'date', 'category')
  yAxisKey?: string // Column for Y Axis (e.g., 'count', 'value')
  nameKey?: string // For Pie charts (e.g., 'status')

  // Style
  color?: string // Main color for the chart/metric
  showLegend?: boolean
  showGrid?: boolean
}

// Parameters for function execution
export interface FunctionParameter {
  name: string
  type: "text" | "number" | "boolean" | "date" | "array"
  required: boolean
  defaultValue?: any
  description?: string
}

// New unified Panel interface
export interface Panel {
  id: string
  title: string
  description?: string
  createdAt: number

  // Source configuration
  sourceType: SourceType
  sourceName: string // Name of the view, function, or table

  // For tables, we might still need a query
  // For views and functions, this is not needed
  query?: string

  // For functions, we need parameters
  functionParameters?: Record<string, any>
  functionDefinition?: FunctionParameter[] // Schema of expected parameters

  // Visualization Settings
  type: VizType
  config: VizConfig

  // Optional: Filtering context
  dateRange?: {
    type: DateRangeType
    column?: string
  }
}

// Query analysis result interface
export interface QueryAnalysis {
  isComplex: boolean
  hasAggregates: boolean
  hasGroupBy: boolean
  hasJoins: boolean
  hasCTEs: boolean
  hasSubqueries: boolean
  aggregateFunctions: string[]
  tables: string[]
  complexity: "simple" | "moderate" | "complex"
  groupByColumns?: string[]
}

// RPC Function interface
export interface PanelRpcFunction {
  name: string
  sql: string
  hash: string
  status: "pending" | "created" | "outdated" | "error"
  createdAt: number
  updatedAt?: number
}
