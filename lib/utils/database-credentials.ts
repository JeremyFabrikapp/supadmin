import type { SupabaseCredentials } from "@/types/connection.types"

/**
 * Database credentials interface used by both RPC and Views
 */
export interface DatabaseCredentials {
  connectionString?: string
  host?: string
  port?: number
  database?: string
  user?: string
  password?: string
  ssl?: boolean
}

/**
 * Parse a PostgreSQL connection string to extract credentials
 * Format: postgresql://user:password@host:port/database
 */
export function parseConnectionString(connectionString: string): {
  host: string
  port: number
  database: string
  user: string
  password: string
} {
  try {
    // Supports both postgresql:// and postgres:// formats
    const url = new URL(connectionString)

    return {
      host: url.hostname,
      port: url.port ? parseInt(url.port) : 5432,
      database: url.pathname.replace(/^\//, ""), // Remove leading /
      user: url.username,
      password: url.password,
    }
  } catch (error) {
    // Fallback for passwords with special characters that aren't URL-encoded (e.g., /, ?, #, @)
    try {
      // Regex to manually parse: postgresql://user:pass@host:port/db
      const match = connectionString.match(/^(?:postgres|postgresql):\/\/(.+)/)
      if (!match || !match[1]) throw new Error("Invalid protocol")

      const remaining = match[1]
      // Find the last @ to separate credentials and host
      const lastAt = remaining.lastIndexOf("@")
      if (lastAt === -1) throw new Error("Missing @ separator")

      const credentials = remaining.substring(0, lastAt)
      const hostPart = remaining.substring(lastAt + 1)

      const firstColon = credentials.indexOf(":")
      if (firstColon === -1) throw new Error("Missing password")

      const user = credentials.substring(0, firstColon)
      const password = credentials.substring(firstColon + 1)

      // Parse host:port/database
      const slashIndex = hostPart.indexOf("/")
      if (slashIndex === -1) throw new Error("Missing database")

      const hostPort = hostPart.substring(0, slashIndex)
      const database = hostPart.substring(slashIndex + 1).split("?")[0]
      if (!database) throw new Error("Missing database")

      const [host, port] = hostPort.split(":")
      if (!host) throw new Error("Missing host")

      // Note: We don't use decodeURIComponent here because if new URL() failed,
      // it's likely that the characters weren't URL-encoded
      return {
        host,
        port: port ? parseInt(port) : 5432,
        database,
        user,
        password,
      }
    } catch (fallbackError) {
      throw new Error(
        "Invalid connectionString format. Expected format: postgresql://user:password@host:port/database"
      )
    }
  }
}

/**
 * Convert Supabase credentials to PostgreSQL database credentials
 * Extracts connection info from Supabase URL
 * If a connectionString is provided, it takes priority
 */
export function convertToDatabaseCredentials(
  supabaseCredentials: SupabaseCredentials
): DatabaseCredentials {
  try {
    // If a connection string is provided, use it with priority
    if (supabaseCredentials.dbConnectionString) {
      const parsed = parseConnectionString(
        supabaseCredentials.dbConnectionString
      )
      return {
        connectionString: supabaseCredentials.dbConnectionString,
        host: parsed.host,
        port: parsed.port,
        database: parsed.database,
        user: parsed.user,
        password: parsed.password,
        ssl: true,
      }
    }

    const url = new URL(supabaseCredentials.url)
    const projectRef = url.hostname.split(".")[0]

    // Standard Supabase format: https://<project-ref>.supabase.co
    // PostgreSQL host is: db.<project-ref>.supabase.co
    const host = `db.${projectRef}.supabase.co`

    // Use dbPassword if provided, otherwise fallback to apiKey (less reliable)
    const password =
      supabaseCredentials.dbPassword || supabaseCredentials.apiKey

    if (!supabaseCredentials.dbPassword) {
      console.warn(
        "⚠️ No PostgreSQL password configured. Use Settings > RPC Configuration to set it."
      )
    }

    return {
      host,
      port: 5432,
      database: "postgres",
      user: "postgres",
      password,
      ssl: true,
    }
  } catch (error) {
    throw new Error(
      "Unable to extract PostgreSQL credentials from Supabase URL"
    )
  }
}
