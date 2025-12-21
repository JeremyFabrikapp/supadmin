import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import type {
  ListRpcFunctionsRequest,
  ListRpcFunctionsResponse,
  RpcFunctionInfo,
} from "@/types/rpc-api"

/**
 * POST /api/list-rpc-functions
 *
 * Liste toutes les fonctions RPC PostgreSQL pour les panels
 *
 * Sécurité:
 * - Connexion temporaire avec credentials fournis (jamais stockés)
 * - Requête SELECT en lecture seule uniquement
 * - Timeout strict sur la connexion (5s) et les requêtes (10s)
 * - Fermeture automatique de la connexion
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ListRpcFunctionsRequest

    // Validation des paramètres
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

    // Vérification des credentials minimales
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
    const functions = await withSecureConnection(pgConfig, async conn => {
      const results = await conn.listPanelFunctions()

      // Formater les résultats
      return results.map(row => ({
        name: row.name,
        createdAt: row.created_at?.toISOString(),
      })) as RpcFunctionInfo[]
    })

    // Succès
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
