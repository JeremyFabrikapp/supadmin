import { NextRequest, NextResponse } from "next/server"
import { RpcFunctionGenerator } from "@supadmin/lib/panels"
import { PanelQueryAnalyzer } from "@supadmin/lib/panels"
import {
  withSecureConnection,
  SQLValidators,
  type PostgresSecurityConfig,
} from "@supadmin/lib/api/server"
import type {
  CreateRpcFunctionRequest,
  CreateRpcFunctionResponse,
} from "@supadmin/types"

/**
 * POST /api/create-rpc-function
 *
 * Creates a PostgreSQL RPC function for a panel
 *
 * Security:
 * - Temporary connection with provided credentials (never stored)
 * - Strict SQL validation (whitelist CREATE FUNCTION only)
 * - Strict timeout on connection (5s) and queries (10s)
 * - Automatic connection closure
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateRpcFunctionRequest

    // Parameter validation
    if (!body.panelId || !body.query || !body.credentials) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required parameters: panelId, query, credentials",
        } as CreateRpcFunctionResponse,
        { status: 400 }
      )
    }

    const { panelId, query, credentials } = body

    // Minimum credentials check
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
        } as CreateRpcFunctionResponse,
        { status: 400 }
      )
    }

    // Query analysis
    const analysis = PanelQueryAnalyzer.analyzeQuery(query)

    // Check if query is complex (requires RPC)
    if (!analysis.isComplex) {
      return NextResponse.json(
        {
          success: false,
          error: "Query is too simple for RPC. Use REST API instead.",
        } as CreateRpcFunctionResponse,
        { status: 400 }
      )
    }

    // RPC function generation
    const rpcFunction = RpcFunctionGenerator.generateRpcFunction(panelId, query)
    const { name: functionName, sql: functionSQL, hash } = rpcFunction

    // Secure connection configuration
    const pgConfig: PostgresSecurityConfig = {
      host: credentials.host,
      port: credentials.port || 5432,
      database: credentials.database,
      user: credentials.user,
      password: credentials.password,
      ssl: credentials.ssl ?? true,
      connectionTimeoutMillis: 5000, // 5 seconds max
      statementTimeoutMillis: 10000, // 10 seconds max
    }

    // Execution with secure and ephemeral connection
    const result = await withSecureConnection(pgConfig, async conn => {
      // Check if function already exists
      const exists = await conn.functionExists(functionName)

      if (exists) {
        // Function already exists, return success with informative message
        return {
          success: true,
          message: `Function ${functionName} already exists and is available`,
          alreadyExists: true,
        }
      }

      // Validate SQL (whitelist CREATE FUNCTION only)
      if (!SQLValidators.isCreateFunctionOnly(functionSQL)) {
        return {
          success: false,
          error: "Invalid SQL: Only CREATE FUNCTION statements are allowed",
        }
      }

      // Execute the function creation and security setup in a single transaction
      // We validated functionSQL above, so we can execute the combined block safely
      await conn.executeQuery(`
        BEGIN;
        ${functionSQL};
        REVOKE ALL ON FUNCTION ${functionName}() FROM PUBLIC;
        GRANT ALL ON FUNCTION ${functionName}() TO service_role;
        COMMIT;
      `)

      return {
        success: true,
        message: `Function ${functionName} created successfully`,
        alreadyExists: false,
      }
    })

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          functionName,
          hash,
          error: result.error,
        } as CreateRpcFunctionResponse,
        { status: 400 }
      )
    }

    // Success
    return NextResponse.json(
      {
        success: true,
        functionName,
        hash,
        message: result.message,
      } as CreateRpcFunctionResponse,
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error creating RPC function:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to create RPC function",
      } as CreateRpcFunctionResponse,
      { status: 500 }
    )
  }
}
