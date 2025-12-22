import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@supadmin/lib/api/server"
import type { VerifyViewRequest, VerifyViewResponse } from "@supadmin/types"

/**
 * POST /api/verify-view
 *
 * Verifies the existence of a SQL view
 *
 * Security:
 * - Temporary connection with provided credentials (never stored)
 * - Read-only SELECT query only
 * - Strict timeout on connection (5s) and queries (10s)
 * - Automatic connection closure
 */
export async function POST(request: NextRequest) {
  let body: VerifyViewRequest | null = null

  try {
    body = (await request.json()) as VerifyViewRequest

    // Parameter validation
    if (!body.viewName || !body.credentials) {
      return NextResponse.json(
        {
          exists: false,
          error: "Missing required parameters: viewName and credentials",
        } as VerifyViewResponse,
        { status: 400 }
      )
    }

    const { viewName, credentials } = body

    // View name validation
    if (!/^[a-z][a-z0-9_]*$/.test(viewName)) {
      return NextResponse.json(
        {
          exists: false,
          error: "Invalid view name format",
        } as VerifyViewResponse,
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
          exists: false,
          error:
            "Invalid credentials: host, database, user, and password are required",
        } as VerifyViewResponse,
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
    const exists = await withSecureConnection(pgConfig, async conn => {
      return await conn.viewExists(viewName)
    })

    // Success
    return NextResponse.json(
      {
        exists,
        viewName,
      } as VerifyViewResponse,
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error verifying view:", error)

    return NextResponse.json(
      {
        exists: false,
        viewName: body?.viewName || "",
        error: error.message || "Failed to verify view",
      } as VerifyViewResponse,
      { status: 500 }
    )
  }
}
