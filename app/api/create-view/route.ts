import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
  SQLValidators,
} from "@/lib/api/postgres-security"
import type { CreateViewRequest, CreateViewResponse } from "@/types/views-api"

/**
 * POST /api/create-view
 *
 * Crée une vue SQL dans la base de données
 *
 * Sécurité:
 * - Connexion temporaire avec credentials fournis (jamais stockés)
 * - Validation stricte du SQL (CREATE VIEW uniquement)
 * - Timeout strict sur la connexion (5s) et les requêtes (30s pour CREATE VIEW)
 * - Fermeture automatique de la connexion
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateViewRequest

    // Validation des paramètres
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

    // Validation du nom de vue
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

    // Validation des credentials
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

    // Validation du SQL - doit être une CREATE VIEW uniquement
    if (!SQLValidators.isCreateViewOnly(query)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid SQL query. Only CREATE VIEW statements are allowed",
        } as CreateViewResponse,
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
      statementTimeoutMillis: 30000, // 30s pour CREATE VIEW
    }

    // Exécution avec connexion sécurisée et éphémère
    await withSecureConnection(pgConfig, async conn => {
      // Si force=true, on ne vérifie pas l'existence et on utilise CREATE OR REPLACE
      if (!force) {
        // Vérifier si la vue existe déjà
        const exists = await conn.viewExists(viewName)
        if (exists) {
          throw new Error(`View '${viewName}' already exists`)
        }
      }

      // Créer la vue (avec OR REPLACE si force=true)
      await conn.createView(viewName, query, description)
    })

    // Succès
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
