import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@supadmin/lib/api/server"
import type {
  ListRpcFunctionsRequest,
  ListRpcFunctionsResponse,
  RpcFunctionInfo,
} from "@supadmin/types"

/**
 * POST /api/list-rpc-functions
 *
 * List all PostgreSQL RPC functions for panels
 *
 * Security:
 * - Temporary connection with provided credentials (never stored)
 * - Read-only SELECT query only
 * - Strict timeout on connection (5s) and queries (10s)
 * - Automatic connection closure
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ListRpcFunctionsRequest

    // Parameter validation
    if (!body.credentials) {
      return NextResponse.json(
        {
          functions: [],
          count: 0,
          error: "Missing required parameter: credentials",
        } as ListRpcFunctionsResponse,
        { status: 400 }
      )
    }

    const { credentials } = body

    // Minimum credentials check
    if (
      !credentials.host ||
      !credentials.database ||
      !credentials.user ||
      !credentials.password
    ) {
      return NextResponse.json(
        {
          functions: [],
          count: 0,
          error:
            "Invalid credentials: host, database, user, and password are required",
        } as ListRpcFunctionsResponse,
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
    const functions = await withSecureConnection(pgConfig, async conn => {
      const results = await conn.listPanelFunctions()

      // Format results
      return results.map(row => ({
        name: row.name,
        createdAt: row.created_at?.toISOString(),
      })) as RpcFunctionInfo[]
    })

    // Success
    return NextResponse.json(
      {
        functions,
        count: functions.length,
      } as ListRpcFunctionsResponse,
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error listing RPC functions:", error)

    return NextResponse.json(
      {
        functions: [],
        count: 0,
        error: error.message || "Failed to list RPC functions",
      } as ListRpcFunctionsResponse,
      { status: 500 }
    )
  }
}
