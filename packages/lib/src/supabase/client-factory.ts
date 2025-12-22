/**
 * Factory to create Supabase client instances
 */

import { createClient, SupabaseClient } from "@supabase/supabase-js"
import type {
  SupabaseCredentials,
  ValidationResult,
} from "@supadmin/types"
import { validateCredentials, isServiceRoleKey } from "../utils/validators"

/**
 * Global Supabase client instance
 * Allows reusing the same client across the application
 */
let supabaseClient: SupabaseClient | null = null

/**
 * Creates a Supabase client instance with the provided credentials
 * @param credentials - Supabase URL and API key
 * @returns Supabase client instance
 * @throws Error if credentials are invalid
 */
export function createSupabaseClient(
  credentials: SupabaseCredentials
): SupabaseClient {
  // Validate credentials before creating the client
  const validation = validateCredentials(credentials.url, credentials.apiKey)
  if (!validation.isValid) {
    throw new Error(validation.error || "Invalid credentials")
  }

  try {
    // Generate a unique storage key based on the URL to avoid conflicts
    const urlHash = btoa(credentials.url)
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 16)

    // Create the Supabase client
    const client = createClient(credentials.url, credentials.apiKey, {
      auth: {
        persistSession: false, // No auth session for this dashboard
        storageKey: `sb-${urlHash}-auth-token`, // Unique storage key per connection
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      db: {
        schema: "public", // Default schema
      },
    })

    // Store the global instance
    supabaseClient = client

    return client
  } catch (error) {
    throw new Error(
      `Failed to create Supabase client: ${error instanceof Error ? error.message : "Unknown error"}`
    )
  }
}

/**
 * Retrieves the current Supabase client instance
 * @returns Client instance or null if not initialized
 */
export function getSupabaseClient(): SupabaseClient | null {
  return supabaseClient
}

/**
 * Tests the connection to Supabase with the provided credentials
 * @param credentials - Supabase URL and API key
 * @returns Validation result with error message if failed
 */
export async function testConnection(
  credentials: SupabaseCredentials
): Promise<ValidationResult> {
  try {
    // Determine key type
    const keyType = isServiceRoleKey(credentials.apiKey)
      ? "service_role"
      : "anon"

    // Test with Supabase OpenAPI endpoint
    // This method works with all key types (anon and service_role)
    const baseUrl = credentials.url.replace(/\/$/, "")
    const response = await fetch(`${baseUrl}/rest/v1/`, {
      method: "GET",
      headers: {
        apikey: credentials.apiKey,
        Authorization: `Bearer ${credentials.apiKey}`,
      },
    })

    if (!response.ok) {
      // HTTP Error (401, 403, 404, etc.)
      console.error("Supabase connection error:", response.statusText)
      return {
        isValid: false,
        error: `Connection failed: ${response.statusText} (${response.status})`,
      }
    }

    // Verify that the response contains valid JSON
    // Supabase can return different Content-Types (application/json, application/vnd.pgrst.object+json, etc.)
    try {
      const data = await response.json()

      // Verify that it is a valid OpenAPI spec
      if (!data || typeof data !== "object" || !data.swagger) {
        return {
          isValid: false,
          error:
            "Invalid response from Supabase server (OpenAPI format not recognized)",
        }
      }

      return {
        isValid: true,
        keyType,
      }
    } catch (parseError) {
      return {
        isValid: false,
        error: "Unable to parse JSON response",
      }
    }
  } catch (error) {
    console.error("Connection test exception:", error)
    return {
      isValid: false,
      error: `Unable to connect: ${error instanceof Error ? error.message : "Unknown error"}`,
    }
  }
}

/**
 * Resets the Supabase client
 * Useful during logout
 */
export function resetSupabaseClient(): void {
  supabaseClient = null
}
