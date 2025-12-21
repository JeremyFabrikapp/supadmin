import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import { convertToDatabaseCredentials } from "@/lib/utils/database-credentials"

/**
 * POST /api/assistant/sample-data
 *
 * Secure proxy for table sample data for AI assistant
 * Returns limited sample rows without exposing credentials or sensitive data
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { credentials, tableName, limit = 5 } = body

    // Validation
    if (!credentials) {
      return NextResponse.json(
        { success: false, error: "Database credentials are required" },
        { status: 400 }
      )
    }

    if (!tableName) {
      return NextResponse.json(
        { success: false, error: "Table name is required" },
        { status: 400 }
      )
    }

    // Validate table name (prevent SQL injection)
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
      return NextResponse.json(
        { success: false, error: "Invalid table name" },
        { status: 400 }
      )
    }

    // Limit the limit (prevent large data exposure)
    const safeLimit = Math.min(Math.max(1, parseInt(limit)), 10)

    const dbCredentials = convertToDatabaseCredentials(credentials)

    // Validate required fields
    if (
      !dbCredentials.host ||
      !dbCredentials.database ||
      !dbCredentials.user ||
      !dbCredentials.password
    ) {
      return NextResponse.json(
        { error: "Missing required database credentials" },
        { status: 400 }
      )
    }

    // Configuration de connexion sécurisée
    const pgConfig: PostgresSecurityConfig = {
      host: dbCredentials.host,
      port: dbCredentials.port || 5432,
      database: dbCredentials.database,
      user: dbCredentials.user,
      password: dbCredentials.password,
      ssl: dbCredentials.ssl ?? true,
      connectionTimeoutMillis: 5000,
      statementTimeoutMillis: 10000,
    }

    let sampleData: any = {}

    // Exécution avec connexion sécurisée et éphémère
    await withSecureConnection(pgConfig, async conn => {
      // First verify the table exists
      // Escape single quotes in table name to prevent SQL injection
      const escapedTableName = tableName.replace(/'/g, "''")
      const tableExistsQuery = `
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = '${escapedTableName}'
        )
      `
      const tableExistsResult = await conn.executeQuery(tableExistsQuery)

      if (!tableExistsResult.rows[0].exists) {
        throw new Error(`Table '${tableName}' does not exist`)
      }

      // Get column information
      const columnsQuery = `
        SELECT column_name, data_type
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = '${escapedTableName}'
        ORDER BY ordinal_position
      `
      const columnsResult = await conn.executeQuery(columnsQuery)

      // Get sample data
      // Double-quote the table name for proper identifier handling
      const sampleQuery = `SELECT * FROM "${tableName}" LIMIT ${safeLimit}`
      const sampleResult = await conn.executeQuery(sampleQuery)

      // Sanitize sensitive data (remove potential passwords, tokens, etc.)
      const sanitizedRows = sampleResult.rows.map(row => {
        const sanitizedRow: any = {}
        for (const [key, value] of Object.entries(row)) {
          const lowerKey = key.toLowerCase()
          // Hide potentially sensitive fields
          if (
            lowerKey.includes("password") ||
            lowerKey.includes("token") ||
            lowerKey.includes("secret") ||
            lowerKey.includes("key")
          ) {
            sanitizedRow[key] = "[HIDDEN]"
          } else if (typeof value === "string" && value.length > 100) {
            // Truncate very long strings
            sanitizedRow[key] = value.substring(0, 97) + "..."
          } else {
            sanitizedRow[key] = value
          }
        }
        return sanitizedRow
      })

      sampleData = {
        tableName,
        columns: columnsResult.rows,
        rowCount: sampleResult.rowCount,
        sampleRows: sanitizedRows,
        totalColumns: columnsResult.rows.length,
      }
    })

    return NextResponse.json({
      success: true,
      data: sampleData,
    })
  } catch (error: any) {
    console.error("Error fetching sample data:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch sample data",
      },
      { status: 500 }
    )
  }
}
