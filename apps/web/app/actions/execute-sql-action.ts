"use server"

import { QueryResult } from "@supadmin/types"
import type { SupabaseCredentials } from "@supadmin/types"

/**
 * Executes a SQL query via Supabase's 'exec_sql' RPC function.
 * This approach bypasses @supabase/sql-to-rest limitations (WASM issues)
 * and allows execution of any valid SQL supported by Postgres.
 *
 * Prerequisite: The 'exec_sql' function must be created in the database.
 * See RPC_SETUP.md for instructions.
 *
 * @param query - The SQL query to execute
 * @param credentials - Supabase credentials
 * @returns Query result
 */
export async function executeSqlAction(
  query: string,
  credentials: SupabaseCredentials
): Promise<QueryResult> {
  if (!credentials?.url || !credentials?.apiKey) {
    throw new Error("Connection not configured")
  }

  const startTime = Date.now()

  try {
    const baseUrl = credentials.url.replace(/\/$/, "") // Remove trailing slash
    const fullUrl = `${baseUrl}/rest/v1/rpc/exec_sql`

    // Execute the request
    const response = await fetch(fullUrl, {
      method: "POST",
      headers: {
        apikey: credentials.apiKey,
        Authorization: `Bearer ${credentials.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql_query: query }),
    })

    const executionTime = Date.now() - startTime

    if (!response.ok) {
      const errorText = await response.text()
      let errorMessage = "Error executing query"

      try {
        const errorJson = JSON.parse(errorText)
        // If RPC function does not exist (404), specific message
        if (response.status === 404) {
          errorMessage =
            "RPC function 'exec_sql' not found. Please execute the setup script (see RPC_SETUP.md)."
        } else {
          errorMessage = errorJson.message || errorJson.hint || errorMessage
        }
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
    // exec_sql returns json_agg, so it's typically an array of objects
    const data = await response.json()

    // If data is null (no results), return an empty array
    const rows = data || []

    return {
      rows: Array.isArray(rows) ? rows : [rows],
      error: null,
      affectedRows: Array.isArray(rows) ? rows.length : undefined,
      executionTime,
    }
  } catch (err: any) {
    const executionTime = Date.now() - startTime

    const errorMessage =
      err.message || "An error occurred while executing the query"

    return {
      rows: [],
      error: errorMessage,
      executionTime,
    }
  }
}
