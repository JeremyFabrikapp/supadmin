import { NextRequest, NextResponse } from "next/server"
import {
  withSecureConnection,
  SQLValidators,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import type {
  DeleteRpcFunctionRequest,
  DeleteRpcFunctionResponse,
} from "@/types/rpc-api"

/**
 * POST /api/delete-rpc-function
 *
 * Supprime une fonction RPC PostgreSQL
 *
 * Sécurité:
 * - Connexion temporaire avec credentials fournis (jamais stockés)
 * - Validation stricte du SQL (DROP FUNCTION uniquement)
 * - Timeout strict sur la connexion (5s) et les requêtes (10s)
 * - Fermeture automatique de la connexion
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as DeleteRpcFunctionRequest

    // Validation des paramètres
    if (!body.functionName || !body.credentials) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required parameters: functionName, credentials",
        } as DeleteRpcFunctionResponse,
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
          success: false,
          functionName,
          error:
            "Invalid credentials: host, database, user, and password are required",
        } as DeleteRpcFunctionResponse,
        { status: 400 }
      )
    }

    // Validation du nom de fonction (format supadmin_panel_*)
    if (!/^supadmin_panel_[a-z0-9_]+$/.test(functionName)) {
      return NextResponse.json(
        {
          success: false,
          functionName,
          error: "Invalid function name format. Must match: supadmin_panel_*",
        } as DeleteRpcFunctionResponse,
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
    const result = await withSecureConnection(pgConfig, async conn => {
      // Vérifier si la fonction existe
      const exists = await conn.functionExists(functionName)

      if (!exists) {
        return {
          success: false,
          error: `Function ${functionName} does not exist`,
        }
      }

      // Supprimer la fonction
      await conn.dropFunction(functionName)

      return {
        success: true,
        message: `Function ${functionName} deleted successfully`,
      }
    })

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          functionName,
          error: result.error,
        } as DeleteRpcFunctionResponse,
        { status: 404 }
      )
    }

    // Succès
    return NextResponse.json(
      {
        success: true,
        functionName,
        message: result.message,
      } as DeleteRpcFunctionResponse,
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error deleting RPC function:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to delete RPC function",
      } as DeleteRpcFunctionResponse,
      { status: 500 }
    )
  }
}
