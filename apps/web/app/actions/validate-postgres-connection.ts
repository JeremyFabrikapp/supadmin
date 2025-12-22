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
 * Server action to validate a PostgreSQL connection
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
      
      // Common errors mapping
      if (message.includes("password authentication failed")) {
        return {
          success: false,
          error: "Authentication failed",
          details: "The PostgreSQL password is incorrect. Note that it is different from your Supabase API key.",
        }
      }
      
      if (message.includes("ECONNREFUSED") || message.includes("ETIMEDOUT")) {
        return {
          success: false,
          error: "Unable to contact the server",
          details: "Check the host and port. Ensure your database allows incoming connections.",
        }
      }
      
      if (message.includes("database") && message.includes("does not exist")) {
        return {
          success: false,
          error: "Database not found",
          details: "The specified database does not exist on this server.",
        }
      }

      if (message.includes("ENOTFOUND")) {
        return {
          success: false,
          error: "Host not found",
          details: "The server address (host) is incorrect.",
        }
      }

      if (message.includes("no pg_hba.conf entry")) {
        return {
          success: false,
          error: "Access denied by server",
          details: "The PostgreSQL server refuses the connection. Check IP restrictions or SSL settings.",
        }
      }

      if (message.includes("self signed certificate") || message.includes("certificate verify failed")) {
        return {
          success: false,
          error: "SSL Error",
          details: "The server's SSL certificate could not be verified. Ensure the server accepts SSL connections.",
        }
      }

      return {
        success: false,
        error: "Connection error",
        details: message,
      }
    }
  } catch (error: any) {
    return {
      success: false,
      error: "Invalid configuration",
      details: error.message || String(error),
    }
  }
}
