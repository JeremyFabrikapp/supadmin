/**
 * Factory pour créer des instances du client Supabase
 */

import { createClient, SupabaseClient } from "@supabase/supabase-js"
import type {
  SupabaseCredentials,
  ValidationResult,
} from "../../types/connection.types"
import { validateCredentials, isServiceRoleKey } from "../utils/validators"

/**
 * Instance globale du client Supabase
 * Permet de réutiliser le même client à travers l'application
 */
let supabaseClient: SupabaseClient | null = null

/**
 * Crée une instance du client Supabase avec les credentials fournis
 * @param credentials - URL et clé API Supabase
 * @returns Instance du client Supabase
 * @throws Error si les credentials sont invalides
 */
export function createSupabaseClient(
  credentials: SupabaseCredentials
): SupabaseClient {
  // Valide les credentials avant de créer le client
  const validation = validateCredentials(credentials.url, credentials.apiKey)
  if (!validation.isValid) {
    throw new Error(validation.error || "Credentials invalides")
  }

  try {
    // Generate a unique storage key based on the URL to avoid conflicts
    const urlHash = btoa(credentials.url)
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 16)

    // Crée le client Supabase
    const client = createClient(credentials.url, credentials.apiKey, {
      auth: {
        persistSession: false, // Pas de session auth pour ce dashboard
        storageKey: `sb-${urlHash}-auth-token`, // Unique storage key per connection
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      db: {
        schema: "public", // Schéma par défaut
      },
    })

    // Stocke l'instance globale
    supabaseClient = client

    return client
  } catch (error) {
    throw new Error(
      `Échec de la création du client Supabase: ${error instanceof Error ? error.message : "Erreur inconnue"}`
    )
  }
}

/**
 * Récupère l'instance actuelle du client Supabase
 * @returns Instance du client ou null si non initialisé
 */
export function getSupabaseClient(): SupabaseClient | null {
  return supabaseClient
}

/**
 * Teste la connexion à Supabase avec les credentials fournis
 * @param credentials - URL et clé API Supabase
 * @returns Résultat de validation avec message d'erreur si échec
 */
export async function testConnection(
  credentials: SupabaseCredentials
): Promise<ValidationResult> {
  try {
    // Déterminer le type de clé
    const keyType = isServiceRoleKey(credentials.apiKey)
      ? "service_role"
      : "anon"

    // Tester avec l'endpoint OpenAPI de Supabase
    // Cette méthode fonctionne avec tous les types de clés (anon et service_role)
    const baseUrl = credentials.url.replace(/\/$/, "")
    const response = await fetch(`${baseUrl}/rest/v1/`, {
      method: "GET",
      headers: {
        apikey: credentials.apiKey,
        Authorization: `Bearer ${credentials.apiKey}`,
      },
    })

    if (!response.ok) {
      // Erreur HTTP (401, 403, 404, etc.)
      console.error("Supabase connection error:", response.statusText)
      return {
        isValid: false,
        error: `Échec de connexion: ${response.statusText} (${response.status})`,
      }
    }

    // Vérifier que la réponse contient bien un JSON valide
    // Supabase peut retourner différents Content-Types (application/json, application/vnd.pgrst.object+json, etc.)
    try {
      const data = await response.json()

      // Vérifier que c'est bien une spec OpenAPI valide
      if (!data || typeof data !== "object" || !data.swagger) {
        return {
          isValid: false,
          error:
            "Réponse invalide du serveur Supabase (format OpenAPI non reconnu)",
        }
      }

      return {
        isValid: true,
        keyType,
      }
    } catch (parseError) {
      return {
        isValid: false,
        error: "Impossible de parser la réponse JSON",
      }
    }
  } catch (error) {
    console.error("Connection test exception:", error)
    return {
      isValid: false,
      error: `Impossible de se connecter: ${error instanceof Error ? error.message : "Erreur inconnue"}`,
    }
  }
}

/**
 * Réinitialise le client Supabase
 * Utile lors de la déconnexion
 */
export function resetSupabaseClient(): void {
  supabaseClient = null
}
