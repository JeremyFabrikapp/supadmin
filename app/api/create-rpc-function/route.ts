import { NextRequest, NextResponse } from "next/server"
import { RpcFunctionGenerator } from "@/lib/panels/generator"
import { PanelQueryAnalyzer } from "@/lib/panels/analyzer"
import {
  withSecureConnection,
  SQLValidators,
  type PostgresSecurityConfig,
} from "@/lib/api/postgres-security"
import type {
  CreateRpcFunctionRequest,
  CreateRpcFunctionResponse,
} from "@/types/rpc-api"

/**
 * POST /api/create-rpc-function
 *
 * Crée une fonction RPC PostgreSQL pour un panel
 *
 * Sécurité:
 * - Connexion temporaire avec credentials fournis (jamais stockés)
 * - Validation stricte du SQL (whitelist CREATE FUNCTION uniquement)
 * - Timeout strict sur la connexion (5s) et les requêtes (10s)
 * - Fermeture automatique de la connexion
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateRpcFunctionRequest

    // Validation des paramètres
    if (!body.panelId || !body.query || !body.credentials) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required parameters: panelId, query, credentials",
        } as CreateRpcFunctionResponse,
        { status: 400 }
      )
    }

    const { panelId, query, credentials } = body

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
          error:
            "Invalid credentials: host, database, user, and password are required",
        } as CreateRpcFunctionResponse,
        { status: 400 }
      )
    }

    // Analyse de la requête
    const analysis = PanelQueryAnalyzer.analyzeQuery(query)

    // Vérification que la requête est complexe (nécessite RPC)
    if (!analysis.isComplex) {
      return NextResponse.json(
        {
          success: false,
          error: "Query is too simple for RPC. Use REST API instead.",
        } as CreateRpcFunctionResponse,
        { status: 400 }
      )
    }

    // Génération de la fonction RPC
    const rpcFunction = RpcFunctionGenerator.generateRpcFunction(panelId, query)
    const { name: functionName, sql: functionSQL, hash } = rpcFunction

    // Configuration de connexion sécurisée
    const pgConfig: PostgresSecurityConfig = {
      host: credentials.host,
      port: credentials.port || 5432,
      database: credentials.database,
      user: credentials.user,
      password: credentials.password,
      ssl: credentials.ssl ?? true,
      connectionTimeoutMillis: 5000, // 5 secondes max
      statementTimeoutMillis: 10000, // 10 secondes max
    }

    // Exécution avec connexion sécurisée et éphémère
    const result = await withSecureConnection(pgConfig, async conn => {
      // Vérifier si la fonction existe déjà
      const exists = await conn.functionExists(functionName)

      if (exists) {
        // La fonction existe déjà, retourner un succès avec un message informatif
        return {
          success: true,
          message: `Function ${functionName} already exists and is available`,
          alreadyExists: true,
        }
      }

      // Valider le SQL (whitelist CREATE FUNCTION uniquement)
      if (!SQLValidators.isCreateFunctionOnly(functionSQL)) {
        return {
          success: false,
          error: "Invalid SQL: Only CREATE FUNCTION statements are allowed",
        }
      }

      // Execute the function creation and security setup in a single transaction
      // We validated functionSQL above, so we can execute the combined block safely
      await conn.executeQuery(`
        BEGIN;
        ${functionSQL};
        REVOKE ALL ON FUNCTION ${functionName}() FROM PUBLIC;
        GRANT ALL ON FUNCTION ${functionName}() TO service_role;
        COMMIT;
      `)

      return {
        success: true,
        message: `Function ${functionName} created successfully`,
        alreadyExists: false,
      }
    })

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          functionName,
          hash,
          error: result.error,
        } as CreateRpcFunctionResponse,
        { status: 400 }
      )
    }

    // Succès
    return NextResponse.json(
      {
        success: true,
        functionName,
        hash,
        message: result.message,
      } as CreateRpcFunctionResponse,
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error creating RPC function:", error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to create RPC function",
      } as CreateRpcFunctionResponse,
      { status: 500 }
    )
  }
}
