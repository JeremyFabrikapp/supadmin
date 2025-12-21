import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import type {
  VerifyRpcFunctionRequest,
  VerifyRpcFunctionResponse,
} from "@/types/rpc-api"

/**
 * POST /api/verify-rpc-function
 *
 * Vérifie si une fonction RPC PostgreSQL existe
 *
 * Sécurité:
 * - Connexion temporaire avec credentials fournis (jamais stockés)
 * - Requête SELECT en lecture seule uniquement
 * - Timeout strict sur la connexion (5s) et les requêtes (10s)
 * - Fermeture automatique de la connexion
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as VerifyRpcFunctionRequest

    // Validation des paramètres
    if (!body.functionName || !body.credentials) {
      return NextResponse.json(
        {
          exists: false,
          error: "Missing required parameters: functionName, credentials",
        } as VerifyRpcFunctionResponse,
        { status: 400 }
      )
    }

    const { functionName, credentials } = body

    // Vérification des credentials minimales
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
        } as VerifyRpcFunctionResponse,
        { status: 400 }
      )
    }

    // Validation du nom de fonction (format supadmin_panel_*)
    if (!/^supadmin_panel_[a-z0-9_]+$/.test(functionName)) {
      return NextResponse.json(
        {
          exists: false,
          functionName,
          error: "Invalid function name format. Must match: supadmin_panel_*",
        } as VerifyRpcFunctionResponse,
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
      return await conn.functionExists(functionName)
    })

    // Succès
    return NextResponse.json(
      {
        exists,
        functionName,
      } as VerifyRpcFunctionResponse,
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error verifying RPC function:", error)

    return NextResponse.json(
      {
        exists: false,
        error: error.message || "Failed to verify RPC function",
      } as VerifyRpcFunctionResponse,
      { status: 500 }
    )
  }
}
