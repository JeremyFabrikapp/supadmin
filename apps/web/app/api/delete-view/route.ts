import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@supadmin/lib/api/server"
import type { DeleteViewRequest, DeleteViewResponse } from "@supadmin/types"

/**
 * POST /api/delete-view
 *
 * Deletes a SQL view
 *
 * Security:
 * - Temporary connection with provided credentials (never stored)
 * - Strict validation of view name
 * - Strict timeout on connection (5s) and queries (10s)
 * - Automatic connection closure
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as DeleteViewRequest

    // Parameter validation
    if (!body.viewName || !body.credentials) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required parameters: viewName and credentials",
        } as DeleteViewResponse,
        { status: 400 }
      )
    }

    const { viewName, credentials } = body

    // View name validation
    if (!/^[a-z][a-z0-9_]*$/.test(viewName)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid view name format",
        } as DeleteViewResponse,
        { status: 400 }
      )
    }

    // Credentials validation
    if (
      !credentials.host ||
      !credentials.database ||
      !credentials.user ||
      !credentials.password
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid credentials: host, database, user, and password are required",
        } as DeleteViewResponse,
        { status: 400 }
      )
    }

    // Secure connection configuration
    const pgConfig: PostgresSecurityConfig = {
      host: credentials.host,
      port: credentials.port || 5432,
      database: credentials.database,
      user: credentials.user,
      password: credentials.password,
      ssl: credentials.ssl ?? true,
      connectionTimeoutMillis: 5000,
      statementTimeoutMillis: 10000,
    }

    // Execution with secure and ephemeral connection
    await withSecureConnection(pgConfig, async conn => {
      // Check if view exists before deleting it
      const exists = await conn.viewExists(viewName)
      if (!exists) {
        throw new Error(`View '${viewName}' does not exist`)
      }

      // Delete the view
      await conn.dropView(viewName)
    })

    // Success
    return NextResponse.json(
      {
        success: true,
      } as DeleteViewResponse,
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error deleting view:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to delete view",
      } as DeleteViewResponse,
      { status: 500 }
    )
  }
}
