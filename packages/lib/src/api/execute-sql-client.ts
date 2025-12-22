import { QueryResult } from "@supadmin/types"
import type { SupabaseCredentials } from "@supadmin/types"

/**
 * Checks if a query is destructive
 * @param query - The SQL query to check
 * @returns true if the query is potentially destructive
 */
export function isDestructiveQuery(query: string): boolean {
  const upperQuery = query.trim().toUpperCase()
  return (
    upperQuery.startsWith("DROP") ||
    upperQuery.startsWith("TRUNCATE") ||
    upperQuery.startsWith("DELETE") ||
    upperQuery.includes(" DROP ") ||
    upperQuery.includes(" TRUNCATE ") ||
    upperQuery.includes(" DELETE ")
  )
}

/**
 * Interface for the sql-to-rest API response
 */
interface SqlToRestResponse {
  method: string
  path: string
  fullPath: string
  params: Record<string, string>
}

/**
 * Client to execute SQL queries via sql-to-rest.
 *
 * Process:
 * 1. Calls the API Route to convert SQL into a Supabase REST endpoint
 * 2. Executes the REST query directly with the client's credentials
 *
 * Advantages:
 * - Credentials remain on the client side (security)
 * - WASM works in the Next.js API Route
 * - Compatible with the REST approach (no RPC)
 */
export async function executeSqlClient(
  query: string,
  credentials: SupabaseCredentials
): Promise<QueryResult> {
  if (!credentials?.url || !credentials?.apiKey) {
    throw new Error("Connection not configured")
  }

  const startTime = Date.now()

  try {
    // Step 1: Convert SQL to REST endpoint via the API Route
    const convertResponse = await fetch("/api/sql-to-rest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    })

    if (!convertResponse.ok) {
      const errorData = await convertResponse.json()
      return {
        rows: [],
        error: errorData.error || "Error during SQL conversion",
        executionTime: Date.now() - startTime,
      }
    }

    const restEndpoint: SqlToRestResponse = await convertResponse.json()

    // Step 2: Build the full URL with parameters
    const baseUrl = credentials.url.replace(/\/$/, "") // Remove trailing slash
    // Adding the /rest/v1 prefix required by the Supabase API
    const url = new URL(`${baseUrl}/rest/v1${restEndpoint.path}`)

    // Add query string parameters
    Object.entries(restEndpoint.params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    // Step 3: Execute the REST query directly with the client's credentials
    const dataResponse = await fetch(url.toString(), {
      method: restEndpoint.method,
      headers: {
        apikey: credentials.apiKey,
        Authorization: `Bearer ${credentials.apiKey}`,
        "Content-Type": "application/json",
      },
    })

    const executionTime = Date.now() - startTime

    if (!dataResponse.ok) {
      const errorText = await dataResponse.text()
      let errorMessage = "Error during query execution"

      try {
        const errorJson = JSON.parse(errorText)
        errorMessage = errorJson.message || errorJson.hint || errorMessage
      } catch {
        errorMessage = errorText || errorMessage
      }

      return {
        rows: [],
        error: errorMessage,
        executionTime,
      }
    }

    // Parse the response
    const data = await dataResponse.json()
    const rows = Array.isArray(data) ? data : [data]

    return {
      rows,
      error: null,
      affectedRows: rows.length,
      executionTime,
    }
  } catch (err: any) {
    const executionTime = Date.now() - startTime

    const errorMessage =
      err.message || "An error occurred during query execution"

    return {
      rows: [],
      error: errorMessage,
      executionTime,
    }
  }
}
