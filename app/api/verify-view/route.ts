import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import type { VerifyViewRequest, VerifyViewResponse } from "@/types/views-api"

/**
 * POST /api/verify-view
 *
 * Vérifie l'existence d'une vue SQL
 *
 * Sécurité:
 * - Connexion temporaire avec credentials fournis (jamais stockés)
 * - Requête SELECT en lecture seule uniquement
 * - Timeout strict sur la connexion (5s) et les requêtes (10s)
 * - Fermeture automatique de la connexion
 */
export async function POST(request: NextRequest) {
  let body: VerifyViewRequest | null = null

  try {
    body = (await request.json()) as VerifyViewRequest

    // Validation des paramètres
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

    // Validation du nom de vue
    if (!/^[a-z][a-z0-9_]*$/.test(viewName)) {
      return NextResponse.json(
        {
          exists: false,
          error: "Invalid view name format",
        } as VerifyViewResponse,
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
          exists: false,
          error:
            "Invalid credentials: host, database, user, and password are required",
        } as VerifyViewResponse,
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
    const exists = await withSecureConnection(pgConfig, async conn => {
      return await conn.viewExists(viewName)
    })

    // Succès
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
