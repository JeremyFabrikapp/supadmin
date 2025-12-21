"use server"

import { QueryResult } from "../../types/query.types"
import type { SupabaseCredentials } from "../../types/connection.types"

/**
 * Exécute une requête SQL via la fonction RPC 'exec_sql' de Supabase.
 * Cette approche contourne les limitations de @supabase/sql-to-rest (problèmes WASM)
 * et permet l'exécution de tout SQL valide supporté par Postgres.
 *
 * Prérequis : La fonction 'exec_sql' doit être créée dans la base de données.
 * Voir RPC_SETUP.md pour les instructions.
 *
 * @param query - La requête SQL à exécuter
 * @param credentials - Les credentials Supabase
 * @returns Le résultat de la requête
 */
export async function executeSqlAction(
  query: string,
  credentials: SupabaseCredentials
): Promise<QueryResult> {
  if (!credentials?.url || !credentials?.apiKey) {
    throw new Error("Connexion non configurée")
  }

  const startTime = Date.now()

  try {
    const baseUrl = credentials.url.replace(/\/$/, "") // Remove trailing slash
    const fullUrl = `${baseUrl}/rest/v1/rpc/exec_sql`

    // Execute the request
    const response = await fetch(fullUrl, {
      method: "POST",
      headers: {
        apikey: credentials.apiKey,
        Authorization: `Bearer ${credentials.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql_query: query }),
    })

    const executionTime = Date.now() - startTime

    if (!response.ok) {
      const errorText = await response.text()
      let errorMessage = "Erreur lors de l'exécution de la requête"

      try {
        const errorJson = JSON.parse(errorText)
        // Si la fonction RPC n'existe pas (404), message spécifique
        if (response.status === 404) {
          errorMessage =
            "La fonction RPC 'exec_sql' est introuvable. Veuillez exécuter le script de configuration (voir RPC_SETUP.md)."
        } else {
          errorMessage = errorJson.message || errorJson.hint || errorMessage
        }
      } catch {
        errorMessage = errorText || errorMessage
      }

      return {
        rows: [],
        error: errorMessage,
        executionTime,
      }
    }

    // Parse the response
    // exec_sql returns json_agg, so it's typically an array of objects
    const data = await response.json()

    // Si data est null (pas de résultats), on retourne un tableau vide
    const rows = data || []

    return {
      rows: Array.isArray(rows) ? rows : [rows],
      error: null,
      affectedRows: Array.isArray(rows) ? rows.length : undefined,
      executionTime,
    }
  } catch (err: any) {
    const executionTime = Date.now() - startTime

    const errorMessage =
      err.message || "Une erreur est survenue lors de l'exécution de la requête"

    return {
      rows: [],
      error: errorMessage,
      executionTime,
    }
  }
}
