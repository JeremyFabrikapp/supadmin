import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
  SQLValidators,
} from "@supadmin/lib/api/server"
import type { CreateViewRequest, CreateViewResponse } from "@supadmin/types"

/**
 * POST /api/create-view
 *
 * Creates a SQL view in the database
 *
 * Security:
 * - Temporary connection with provided credentials (never stored)
 * - Strict SQL validation (CREATE VIEW only)
 * - Strict timeout on connection (5s) and queries (30s for CREATE VIEW)
 * - Automatic connection closure
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateViewRequest

    // Parameter validation
    if (!body.viewName || !body.query || !body.credentials) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Missing required parameters: viewName, query, and credentials",
        } as CreateViewResponse,
        { status: 400 }
      )
    }

    const { viewName, query, description, credentials, force } = body

    // View name validation
    if (!/^[a-z][a-z0-9_]*$/.test(viewName)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid view name. Must start with a letter and contain only lowercase letters, numbers, and underscores",
        } as CreateViewResponse,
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
        } as CreateViewResponse,
        { status: 400 }
      )
    }

    // SQL validation - must be CREATE VIEW only
    if (!SQLValidators.isCreateViewOnly(query)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid SQL query. Only CREATE VIEW statements are allowed",
        } as CreateViewResponse,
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
      statementTimeoutMillis: 30000, // 30s for CREATE VIEW
    }

    // Execution with secure and ephemeral connection
    await withSecureConnection(pgConfig, async conn => {
      // If force=true, we don't check for existence and use CREATE OR REPLACE
      if (!force) {
        // Check if the view already exists
        const exists = await conn.viewExists(viewName)
        if (exists) {
          throw new Error(`View '${viewName}' already exists`)
        }
      }

      // Create the view (with OR REPLACE if force=true)
      await conn.createView(viewName, query, description)
    })

    // Success
    return NextResponse.json(
      {
        success: true,
        viewName,
      } as CreateViewResponse,
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error creating view:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to create view",
      } as CreateViewResponse,
      { status: 500 }
    )
  }
}
