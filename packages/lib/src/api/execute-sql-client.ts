import { QueryResult } from "@supadmin/types"
import type { SupabaseCredentials } from "@supadmin/types"

/**
 * Vérifie si une requête est destructive
 * @param query - La requête SQL à vérifier
 * @returns true si la requête est potentiellement destructive
 */
export function isDestructiveQuery(query: string): boolean {
  const upperQuery = query.trim().toUpperCase()
  return (
    upperQuery.startsWith("DROP") ||
    upperQuery.startsWith("TRUNCATE") ||
    upperQuery.startsWith("DELETE") ||
    upperQuery.includes(" DROP ") ||
    upperQuery.includes(" TRUNCATE ") ||
    upperQuery.includes(" DELETE ")
  )
}

/**
 * Interface pour la réponse de l'API sql-to-rest
 */
interface SqlToRestResponse {
  method: string
  path: string
  fullPath: string
  params: Record<string, string>
}

/**
 * Client pour exécuter des requêtes SQL via sql-to-rest.
 *
 * Process:
 * 1. Appelle l'API Route pour convertir SQL en endpoint REST Supabase
 * 2. Exécute la requête REST directement avec les credentials du client
 *
 * Avantages:
 * - Les credentials restent côté client (sécurité)
 * - Le WASM fonctionne dans l'API Route Next.js
 * - Compatible avec l'approche REST (pas de RPC)
 */
export async function executeSqlClient(
  query: string,
  credentials: SupabaseCredentials
): Promise<QueryResult> {
  if (!credentials?.url || !credentials?.apiKey) {
    throw new Error("Connexion non configurée")
  }

  const startTime = Date.now()

  try {
    // Étape 1: Convertir SQL en endpoint REST via l'API Route
    const convertResponse = await fetch("/api/sql-to-rest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    })

    if (!convertResponse.ok) {
      const errorData = await convertResponse.json()
      return {
        rows: [],
        error: errorData.error || "Erreur lors de la conversion SQL",
        executionTime: Date.now() - startTime,
      }
    }

    const restEndpoint: SqlToRestResponse = await convertResponse.json()

    // Étape 2: Construire l'URL complète avec les paramètres
    const baseUrl = credentials.url.replace(/\/$/, "") // Remove trailing slash
    // Ajout du préfixe /rest/v1 requis par l'API Supabase
    const url = new URL(`${baseUrl}/rest/v1${restEndpoint.path}`)

    // Ajouter les paramètres de query string
    Object.entries(restEndpoint.params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    // Étape 3: Exécuter la requête REST directement avec les credentials du client
    const dataResponse = await fetch(url.toString(), {
      method: restEndpoint.method,
      headers: {
        apikey: credentials.apiKey,
        Authorization: `Bearer ${credentials.apiKey}`,
        "Content-Type": "application/json",
      },
    })

    const executionTime = Date.now() - startTime

    if (!dataResponse.ok) {
      const errorText = await dataResponse.text()
      let errorMessage = "Erreur lors de l'exécution de la requête"

      try {
        const errorJson = JSON.parse(errorText)
        errorMessage = errorJson.message || errorJson.hint || errorMessage
      } catch {
        errorMessage = errorText || errorMessage
      }

      return {
        rows: [],
        error: errorMessage,
        executionTime,
      }
    }

    // Parser la réponse
    const data = await dataResponse.json()
    const rows = Array.isArray(data) ? data : [data]

    return {
      rows,
      error: null,
      affectedRows: rows.length,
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
