"use server"

import { SupabaseCredentials } from "@supadmin/types"
import { convertToDatabaseCredentials } from "@supadmin/lib"
import { SecurePostgresConnection } from "@supadmin/lib/api/server"

export interface ValidationResponse {
  success: boolean
  error?: string
  details?: string
}

/**
 * Action serveur pour valider une connexion PostgreSQL
 */
export async function validatePostgresConnectionAction(
  credentials: SupabaseCredentials
): Promise<ValidationResponse> {
  try {
    const dbCredentials = convertToDatabaseCredentials(credentials)
    
    const connection = new SecurePostgresConnection({
      host: dbCredentials.host || "",
      port: dbCredentials.port || 5432,
      database: dbCredentials.database || "",
      user: dbCredentials.user || "",
      password: dbCredentials.password || "",
      ssl: dbCredentials.ssl,
      connectionString: dbCredentials.connectionString,
      connectionTimeoutMillis: 5000, // 5 seconds timeout for validation
    })

    try {
      await connection.connect()
      await connection.disconnect()
      return { success: true }
    } catch (error: any) {
      const message = error.message || String(error)
      
      // Mapping des erreurs communes
      if (message.includes("password authentication failed")) {
        return {
          success: false,
          error: "Échec de l'authentification",
          details: "Le mot de passe PostgreSQL est incorrect. Notez qu'il est différent de votre clé API Supabase.",
        }
      }
      
      if (message.includes("ECONNREFUSED") || message.includes("ETIMEDOUT")) {
        return {
          success: false,
          error: "Impossible de contacter le serveur",
          details: "Vérifiez l'hôte et le port. Assurez-vous que votre base de données autorise les connexions entrantes.",
        }
      }
      
      if (message.includes("database") && message.includes("does not exist")) {
        return {
          success: false,
          error: "Base de données introuvable",
          details: "La base de données spécifiée n'existe pas sur ce serveur.",
        }
      }

      if (message.includes("ENOTFOUND")) {
        return {
          success: false,
          error: "Hôte introuvable",
          details: "L'adresse du serveur (host) est incorrecte.",
        }
      }

      if (message.includes("no pg_hba.conf entry")) {
        return {
          success: false,
          error: "Accès refusé par le serveur",
          details: "Le serveur PostgreSQL refuse la connexion. Vérifiez les restrictions d'IP ou les paramètres SSL.",
        }
      }

      if (message.includes("self signed certificate") || message.includes("certificate verify failed")) {
        return {
          success: false,
          error: "Erreur SSL",
          details: "Le certificat SSL du serveur n'a pas pu être vérifié. Assurez-vous que le serveur accepte les connexions SSL.",
        }
      }

      return {
        success: false,
        error: "Erreur de connexion",
        details: message,
      }
    }
  } catch (error: any) {
    return {
      success: false,
      error: "Configuration invalide",
      details: error.message || String(error),
    }
  }
}
