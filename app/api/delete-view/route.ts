import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import type { DeleteViewRequest, DeleteViewResponse } from "@/types/views-api"

/**
 * POST /api/delete-view
 *
 * Supprime une vue SQL
 *
 * Sécurité:
 * - Connexion temporaire avec credentials fournis (jamais stockés)
 * - Validation stricte du nom de vue
 * - Timeout strict sur la connexion (5s) et les requêtes (10s)
 * - Fermeture automatique de la connexion
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as DeleteViewRequest

    // Validation des paramètres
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

    // Validation du nom de vue
    if (!/^[a-z][a-z0-9_]*$/.test(viewName)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid view name format",
        } as DeleteViewResponse,
        { status: 400 }
      )
    }

    // Vérification des credentials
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
    await withSecureConnection(pgConfig, async conn => {
      // Vérifier si la vue existe avant de la supprimer
      const exists = await conn.viewExists(viewName)
      if (!exists) {
        throw new Error(`View '${viewName}' does not exist`)
      }

      // Supprimer la vue
      await conn.dropView(viewName)
    })

    // Succès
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
