import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import { convertToDatabaseCredentials } from "@/lib/utils/database-credentials"

/**
 * POST /api/assistant/schema
 *
 * Secure proxy for database schema information for AI assistant
 * Returns sanitized schema info without exposing credentials
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { credentials } = body

    // Validation des credentials
    if (!credentials) {
      return NextResponse.json(
        { success: false, error: "Database credentials are required" },
        { status: 400 }
      )
    }

    const dbCredentials = convertToDatabaseCredentials(credentials)

    // Validate required fields
    if (
      !dbCredentials.host ||
      !dbCredentials.database ||
      !dbCredentials.user ||
      !dbCredentials.password
    ) {
      return NextResponse.json(
        { success: false, error: "Missing required database credentials" },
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

    let schema: any = {}

    // Exécution avec connexion sécurisée et éphémère
    await withSecureConnection(pgConfig, async conn => {
      // Get all tables with their columns
      const tablesQuery = `
        SELECT 
          t.table_name,
          t.table_type,
          obj_description(c.oid, 'pg_class') as table_comment
        FROM information_schema.tables t
        LEFT JOIN pg_class c ON c.relname = t.table_name
        WHERE t.table_schema = 'public'
        AND t.table_type IN ('BASE TABLE', 'VIEW')
        ORDER BY t.table_name
      `

      const tablesResult = await conn.executeQuery(tablesQuery)

      const tables = []
      for (const table of tablesResult.rows) {
        // Get columns for each table
        const columnsQuery = `
          SELECT 
            column_name,
            data_type,
            is_nullable,
            column_default,
            character_maximum_length
          FROM information_schema.columns
          WHERE table_schema = 'public'
          AND table_name = $1
          ORDER BY ordinal_position
        `

        // Escape single quotes in table name
        const escapedTableName = table.table_name.replace(/'/g, "''")
        const columnsQueryWithTable = columnsQuery.replace(
          "$1",
          `'${escapedTableName}'`
        )
        const columnsResult = await conn.executeQuery(columnsQueryWithTable)

        tables.push({
          name: table.table_name,
          type: table.table_type,
          comment: table.table_comment,
          columns: columnsResult.rows.map(col => ({
            name: col.column_name,
            type: col.data_type,
            nullable: col.is_nullable === "YES",
            default: col.column_default,
            maxLength: col.character_maximum_length,
          })),
        })
      }

      // Get views
      const viewsQuery = `
        SELECT 
          viewname as name,
          definition
        FROM pg_views
        WHERE schemaname = 'public'
        ORDER BY viewname
      `
      const viewsResult = await conn.executeQuery(viewsQuery)

      // Get functions
      const functionsQuery = `
        SELECT 
          p.proname as name,
          pg_get_function_result(p.oid) as return_type,
          pg_get_function_arguments(p.oid) as arguments
        FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public'
        AND p.prokind = 'f'
        ORDER BY p.proname
      `
      const functionsResult = await conn.executeQuery(functionsQuery)

      schema = {
        tables,
        views: viewsResult.rows.map(view => ({
          name: view.name,
          // Don't expose full view definition for security
          hasDefinition: !!view.definition,
        })),
        functions: functionsResult.rows.map(func => ({
          name: func.name,
          returnType: func.return_type,
          arguments: func.arguments,
        })),
      }
    })

    return NextResponse.json({
      success: true,
      schema,
    })
  } catch (error: any) {
    console.error("Error fetching database schema:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch database schema",
      },
      { status: 500 }
    )
  }
}
