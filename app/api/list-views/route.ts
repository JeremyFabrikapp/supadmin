import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import type {
  ListViewsRequest,
  ListViewsResponse,
  DatabaseView,
} from "@/types/views-api"

/**
 * POST /api/list-views
 *
 * Liste toutes les vues SQL publiques
 *
 * Sécurité:
 * - Connexion temporaire avec credentials fournis (jamais stockés)
 * - Requête SELECT en lecture seule uniquement
 * - Timeout strict sur la connexion (5s) et les requêtes (10s)
 * - Fermeture automatique de la connexion
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ListViewsRequest

    // Validation des paramètres
    if (!body.credentials) {
      return NextResponse.json(
        {
          views: [],
          error: "Missing required parameter: credentials",
        } as ListViewsResponse,
        { status: 400 }
      )
    }

    const { credentials } = body

    // Vérification des credentials minimales
    if (
      !credentials.host ||
      !credentials.database ||
      !credentials.user ||
      !credentials.password
    ) {
      return NextResponse.json(
        {
          views: [],
          error:
            "Invalid credentials: host, database, user, and password are required",
        } as ListViewsResponse,
        { status: 400 }
      )
    }

    // Configuration de connexion sécurisée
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

    // Exécution avec connexion sécurisée et éphémère
    const views = await withSecureConnection(pgConfig, async conn => {
      const results = await conn.listViews()

      // Formater les résultats en incluant toutes les informations RLS
      return results.map(row => ({
        name: row.name,
        description: row.description || undefined,
        rls_enabled: row.rls_enabled,
        rls_forced: row.rls_forced,
        policy_count: row.policy_count,
        security_invoker: row.security_invoker,
        policies_sql: row.policies_sql || undefined,
      })) as DatabaseView[]
    })

    // Succès
    return NextResponse.json(
      {
        views,
      } as ListViewsResponse,
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error listing views:", error)

    return NextResponse.json(
      {
        views: [],
        error: error.message || "Failed to list views",
      } as ListViewsResponse,
      { status: 500 }
    )
  }
}
