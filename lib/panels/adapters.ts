import { SupabaseClient } from "@supabase/supabase-js"
import { Panel } from "@/types/panel"
import { useDataSourcesStore } from "@/lib/stores/data-sources-store"
import type { SupabaseCredentials } from "@/types/connection.types"
import { sanitizeSql } from "@/lib/utils/sanitize-sql"
import { minifySql } from "@/lib/utils/sql-formatter"

// Default timeout for queries (120 seconds)
const QUERY_TIMEOUT = 120000

// Result type for panel data
export interface PanelDataResult {
  data: Record<string, any>[]
  columns: string[]
  error?: string
}

// Base adapter interface
export interface PanelAdapter {
  execute(
    panel: Panel,
    supabase: SupabaseClient,
    credentials?: SupabaseCredentials
  ): Promise<PanelDataResult>
}

/**
 * Adapter for executing panels that use views as data source
 * Views are queried directly via Supabase REST API
 */
export class ViewAdapter implements PanelAdapter {
  async execute(
    panel: Panel,
    supabase: SupabaseClient
  ): Promise<PanelDataResult> {
    try {
      // Build query
      let query = supabase.from(panel.sourceName).select("*")

      // Apply date range filter if specified
      if (panel.dateRange && panel.dateRange.column) {
        const dateFilter = this.getDateFilter(panel.dateRange.type)
        if (dateFilter) {
          query = query.gte(panel.dateRange.column, dateFilter)
        }
      }

      // Execute query with timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(
          () =>
            reject(
              new Error(`Query timed out after ${QUERY_TIMEOUT / 1000} seconds`)
            ),
          QUERY_TIMEOUT
        )
      })

      const { data, error } = (await Promise.race([
        query,
        timeoutPromise,
      ])) as any

      if (error) {
        return {
          data: [],
          columns: [],
          error: error.message,
        }
      }

      if (!data || data.length === 0) {
        return {
          data: [],
          columns: [],
        }
      }

      // Extract columns from first row
      const columns = data.length > 0 && data[0] ? Object.keys(data[0]) : []

      return {
        data,
        columns,
      }
    } catch (error) {
      return {
        data: [],
        columns: [],
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  private getDateFilter(rangeType: string): string | null {
    const now = new Date()
    switch (rangeType) {
      case "24h":
        return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()
      case "7d":
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
      case "30d":
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
      case "90d":
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString()
      default:
        return null
    }
  }
}

/**
 * Adapter for executing panels that use PostgreSQL functions
 * Functions are called via supabase.rpc()
 */
export class FunctionAdapter implements PanelAdapter {
  async execute(
    panel: Panel,
    supabase: SupabaseClient
  ): Promise<PanelDataResult> {
    try {
      // Execute RPC function with parameters
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(
          () =>
            reject(
              new Error(`Query timed out after ${QUERY_TIMEOUT / 1000} seconds`)
            ),
          QUERY_TIMEOUT
        )
      })

      const { data, error } = (await Promise.race([
        supabase.rpc(panel.sourceName, panel.functionParameters || {}),
        timeoutPromise,
      ])) as any

      if (error) {
        return {
          data: [],
          columns: [],
          error: error.message,
        }
      }

      // Handle different response formats
      let resultData: Record<string, any>[] = []

      if (Array.isArray(data)) {
        resultData = data
      } else if (data && typeof data === "object") {
        // Single object result
        resultData = [data]
      } else {
        // Scalar result
        resultData = [{ result: data }]
      }

      if (resultData.length === 0) {
        return {
          data: [],
          columns: [],
        }
      }

      // Extract columns
      const columns =
        resultData.length > 0 && resultData[0] ? Object.keys(resultData[0]) : []

      return {
        data: resultData,
        columns,
      }
    } catch (error) {
      return {
        data: [],
        columns: [],
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }
}

/**
 * Adapter for executing panels that use tables directly
 * Supports simple queries on tables
 */
export class TableAdapter implements PanelAdapter {
  async execute(
    panel: Panel,
    supabase: SupabaseClient
  ): Promise<PanelDataResult> {
    try {
      // Handle legacy panels
      if (!panel.sourceName) {
        return {
          data: [],
          columns: [],
          error: "No source table specified",
        }
      }

      // For tables, we always select all columns
      // If panel.query contains a full SQL statement (SELECT...), it should use the query adapter instead
      // The select() method only accepts PostgREST column syntax, not full SQL
      let query = supabase.from(panel.sourceName).select("*")

      // Apply date range filter if specified
      if (panel.dateRange && panel.dateRange.column) {
        const dateFilter = this.getDateFilter(panel.dateRange.type)
        if (dateFilter) {
          query = query.gte(panel.dateRange.column, dateFilter)
        }
      }

      // Execute query with timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(
          () =>
            reject(
              new Error(`Query timed out after ${QUERY_TIMEOUT / 1000} seconds`)
            ),
          QUERY_TIMEOUT
        )
      })

      const { data, error } = (await Promise.race([
        query,
        timeoutPromise,
      ])) as any

      if (error) {
        return {
          data: [],
          columns: [],
          error: error.message,
        }
      }

      if (!data || data.length === 0) {
        return {
          data: [],
          columns: [],
        }
      }

      // Extract columns from first row
      const columns = data.length > 0 && data[0] ? Object.keys(data[0]) : []

      return {
        data,
        columns,
      }
    } catch (error) {
      return {
        data: [],
        columns: [],
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  private getDateFilter(rangeType: string): string | null {
    const now = new Date()
    switch (rangeType) {
      case "24h":
        return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()
      case "7d":
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
      case "30d":
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
      case "90d":
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString()
      default:
        return null
    }
  }
}

/**
 * Adapter for executing panels with inline SQL queries
 * Uses the SQL-to-REST API to convert SQL to Supabase REST calls
 */
export class InlineQueryAdapter implements PanelAdapter {
  async execute(
    panel: Panel,
    supabase: SupabaseClient,
    credentials?: SupabaseCredentials
  ): Promise<PanelDataResult> {
    try {
      // Check if we have the query in the panel
      if (!panel.query) {
        return {
          data: [],
          columns: [],
          error: "No SQL query specified in panel",
        }
      }

      if (!credentials?.url || !credentials?.apiKey) {
        return {
          data: [],
          columns: [],
          error: "Database credentials required for inline queries",
        }
      }

      // Sanitize query before execution to fix any split keywords
      const sanitizedQuery = sanitizeSql(panel.query)
      // Minify SQL to ensure it's a single line for sql-to-rest compatibility
      const minifiedQuery = minifySql(sanitizedQuery)

      // Step 1: Convert SQL to REST endpoint via the API Route
      const convertResponse = await fetch("/api/sql-to-rest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: minifiedQuery }),
      })

      if (!convertResponse.ok) {
        const errorData = await convertResponse.json()
        return {
          data: [],
          columns: [],
          error: errorData.error || "Error converting SQL to REST",
        }
      }

      const restEndpoint = await convertResponse.json()

      // Step 2: Build the full URL with parameters
      const baseUrl = credentials.url.replace(/\/$/, "")
      const url = new URL(`${baseUrl}/rest/v1${restEndpoint.path}`)

      // Add query string parameters
      Object.entries(restEndpoint.params).forEach(([key, value]) => {
        url.searchParams.append(key, value as string)
      })

      // Step 3: Execute the REST request with credentials
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), QUERY_TIMEOUT)

      try {
        const dataResponse = await fetch(url.toString(), {
          method: restEndpoint.method,
          headers: {
            apikey: credentials.apiKey,
            Authorization: `Bearer ${credentials.apiKey}`,
            "Content-Type": "application/json",
          },
          signal: controller.signal,
        })

        clearTimeout(timeoutId)

        if (!dataResponse.ok) {
          const errorText = await dataResponse.text()
          let errorMessage = "Error executing query"

          try {
            const errorJson = JSON.parse(errorText)
            errorMessage = errorJson.message || errorJson.hint || errorMessage
          } catch {
            errorMessage = errorText || errorMessage
          }

          return {
            data: [],
            columns: [],
            error: errorMessage,
          }
        }

        // Parse the response
        const data = await dataResponse.json()
        const rows = Array.isArray(data) ? data : [data]

        if (rows.length === 0) {
          return {
            data: [],
            columns: [],
          }
        }

        // Extract columns from first row
        const columns = rows.length > 0 && rows[0] ? Object.keys(rows[0]) : []

        return {
          data: rows,
          columns,
        }
      } catch (error) {
        clearTimeout(timeoutId)
        if (error instanceof Error && error.name === "AbortError") {
          return {
            data: [],
            columns: [],
            error: `Query timed out after ${QUERY_TIMEOUT / 1000} seconds`,
          }
        }
        throw error
      }
    } catch (error) {
      return {
        data: [],
        columns: [],
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }
}

/**
 * Adapter for executing panels that use saved queries
 * Uses the SQL-to-REST API like InlineQueryAdapter
 */
export class SavedQueryAdapter implements PanelAdapter {
  private inlineAdapter = new InlineQueryAdapter()

  async execute(
    panel: Panel,
    supabase: SupabaseClient,
    credentials?: SupabaseCredentials
  ): Promise<PanelDataResult> {
    try {
      // Get the saved query from the store
      const savedQueries = useDataSourcesStore.getState().savedQueries
      const savedQuery = savedQueries.find(q => q.name === panel.sourceName)

      if (!savedQuery) {
        // If it's an inline query (sourceName starts with "inline_"), use the query from the panel
        if (panel.sourceName?.startsWith("inline_") && panel.query) {
          return this.inlineAdapter.execute(panel, supabase, credentials)
        }

        return {
          data: [],
          columns: [],
          error: `Saved query '${panel.sourceName}' not found`,
        }
      }

      // Track usage
      useDataSourcesStore.getState().trackQueryUsage(savedQuery.id)

      // Create a temporary panel with the saved query's SQL
      const tempPanel = {
        ...panel,
        query: savedQuery.query,
      }

      // Use the inline adapter to execute via SQL-to-REST
      return this.inlineAdapter.execute(tempPanel, supabase, credentials)
    } catch (error) {
      return {
        data: [],
        columns: [],
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }
}

/**
 * Helper to detect if a string contains SQL
 */
function containsSQL(value: string | undefined): boolean {
  if (!value) return false
  const upperValue = value.toUpperCase().trim()
  return (
    upperValue.startsWith("SELECT ") ||
    upperValue.startsWith("SELECT\n") ||
    upperValue.includes(" FROM ") ||
    upperValue.includes("\nFROM ") ||
    upperValue.startsWith("WITH ")
  )
}

/**
 * Factory to get the appropriate adapter based on panel source type
 */
export function getPanelAdapter(panel: Panel): PanelAdapter {
  // IMPORTANT: Detect if sourceName or query contains SQL and redirect to query adapter
  // This handles cases where a SQL query was incorrectly stored as view/table
  if (containsSQL(panel.sourceName) || containsSQL(panel.query)) {
    console.warn(
      `Panel ${panel.id} has SQL in sourceName/query but sourceType=${panel.sourceType}, using InlineQueryAdapter`
    )
    return new InlineQueryAdapter()
  }

  // Handle legacy panels without sourceType
  if (!panel.sourceType) {
    console.warn(
      `Panel ${panel.id} has no sourceType, defaulting to table adapter`
    )
    return new TableAdapter()
  }

  switch (panel.sourceType) {
    case "view":
      return new ViewAdapter()
    case "function":
      return new FunctionAdapter()
    case "table":
      return new TableAdapter()
    case "query":
      return new SavedQueryAdapter()
    default:
      throw new Error(`Unknown source type: ${panel.sourceType}`)
  }
}
