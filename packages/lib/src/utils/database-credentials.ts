import { SupabaseCredentials, DatabaseCredentials } from "@supadmin/types"

/**
 * Safely decode URI component, returning original string if decoding fails
 */
function safeDecode(str: string): string {
  try {
    return decodeURIComponent(str)
  } catch {
    return str
  }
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
  // Clean the connection string:
  // 1. Trim whitespace
  // 2. Remove leading '=' (common in some config formats)
  // 3. Remove surrounding quotes (single or double)
  const cleanedString = connectionString
    .trim()
    .replace(/^=/, "")
    .replace(/^["']|["']$/g, "")

  try {
    // Manual parsing is more robust for passwords with special characters (?, #, @)
    // that are not URL-encoded.
    
    // 1. Extract protocol
    const protocolMatch = cleanedString.match(/^(?:postgres|postgresql):\/\//)
    if (!protocolMatch) throw new Error("Invalid protocol")
    const protocol = protocolMatch[0]
    const remaining = cleanedString.substring(protocol.length)

    // 2. Separate credentials and host (split at the LAST '@')
    const lastAt = remaining.lastIndexOf("@")
    if (lastAt === -1) throw new Error("Missing @ separator")

    const credentialsPart = remaining.substring(0, lastAt)
    const hostPart = remaining.substring(lastAt + 1)

    // 3. Parse credentials (user:password)
    const firstColon = credentialsPart.indexOf(":")
    if (firstColon === -1) throw new Error("Missing password in connection string")

    const user = safeDecode(credentialsPart.substring(0, firstColon))
    const password = safeDecode(credentialsPart.substring(firstColon + 1))

    // 4. Parse host, port, and database (host:port/database?params)
    // Split at the first '/' to separate host:port from database?params
    const firstSlash = hostPart.indexOf("/")
    if (firstSlash === -1) throw new Error("Missing database in connection string")

    const hostPort = hostPart.substring(0, firstSlash)
    const dbAndParams = hostPart.substring(firstSlash + 1)

    // Split hostPort into host and port
    const lastColon = hostPort.lastIndexOf(":")
    let host = hostPort
    let port = 5432

    if (lastColon !== -1) {
      host = hostPort.substring(0, lastColon)
      const portStr = hostPort.substring(lastColon + 1)
      if (portStr) port = parseInt(portStr)
    }

    // Split dbAndParams into database and params (at the first '?')
    const firstQuestion = dbAndParams.indexOf("?")
    const database = safeDecode(
      firstQuestion === -1 ? dbAndParams : dbAndParams.substring(0, firstQuestion)
    )

    if (!host) throw new Error("Missing host")
    if (!database) throw new Error("Missing database")

    return {
      host,
      port,
      database,
      user,
      password,
    }
  } catch (error: any) {
    // Fallback to URL parser if manual parsing fails for some reason
    try {
      const url = new URL(cleanedString)
      return {
        host: url.hostname,
        port: url.port ? parseInt(url.port) : 5432,
        database: url.pathname.replace(/^\//, ""),
        user: safeDecode(url.username),
        password: safeDecode(url.password),
      }
    } catch (urlError) {
      throw new Error(
        `Invalid connection string format: ${error.message || "Expected postgresql://user:password@host:port/database"}`
      )
    }
  }
}

/**
 * Connection types for Supabase PostgreSQL
 */
export type SupabaseConnectionType = 
  | "direct"           // Direct connection (db.*.supabase.co:5432)
  | "session-pooler"   // Session pooler (aws-*.pooler.supabase.com:5432)
  | "transaction-pooler" // Transaction pooler (aws-*.pooler.supabase.com:6543)
  | "unknown"          // Not a recognized Supabase pattern

export interface ConnectionTypeInfo {
  type: SupabaseConnectionType
  warning?: string
  recommendation?: string
}

/**
 * Detect the type of Supabase connection from a connection string
 */
export function detectConnectionType(connectionString: string): ConnectionTypeInfo {
  try {
    const parsed = parseConnectionString(connectionString)
    const host = parsed.host.toLowerCase()
    const port = parsed.port

    // Direct connection: db.<project-ref>.supabase.co:5432
    if (host.includes(".supabase.co") && host.startsWith("db.") && port === 5432) {
      return {
        type: "direct",
        recommendation: "Ideal for applications with persistent and long-lived connections, such as those running on virtual machines or long-standing containers."
      }
    }

    // Session pooler: *.pooler.supabase.com:5432
    if (host.includes(".pooler.supabase.com") && port === 5432) {
      return {
        type: "session-pooler",
        warning: "Only recommended as an alternative to Direct Connection when connecting via an IPv4 network.",
        recommendation: "Consider using Direct Connection (port 5432) or Transaction Pooler (port 6543) for better performance."
      }
    }

    // Transaction pooler: *.pooler.supabase.com:6543
    if (host.includes(".pooler.supabase.com") && port === 6543) {
      return {
        type: "transaction-pooler",
        recommendation: "Ideal for stateless applications like serverless functions where each interaction with PostgreSQL is brief and isolated."
      }
    }

    // Unknown pattern
    return {
      type: "unknown"
    }
  } catch {
    return {
      type: "unknown"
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
      const rawConnString = supabaseCredentials.dbConnectionString.trim()
      if (!rawConnString) {
        throw new Error("Connection string is empty")
      }
      
      const parsed = parseConnectionString(rawConnString)
      
      // Use the cleaned version for the actual connection
      const cleanedConnString = rawConnString
        .replace(/^=/, "")
        .replace(/^["']|["']$/g, "")

      return {
        connectionString: cleanedConnString,
        host: parsed.host,
        port: parsed.port,
        database: parsed.database,
        user: parsed.user,
        password: parsed.password,
        ssl: true,
      }
    }

    if (!supabaseCredentials.url) {
      throw new Error("Supabase URL is missing")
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
  } catch (error: any) {
    throw new Error(
      `Unable to extract PostgreSQL credentials: ${error.message || "Invalid Supabase URL"}`
    )
  }
}
