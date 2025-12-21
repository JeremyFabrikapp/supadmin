import { useQuery } from "@tanstack/react-query"
import { useConnectionStore } from "../lib/stores/connection-store"
import { parseOpenAPISpec } from "../lib/introspection/schema-parser"
import type { DatabaseSchema, OpenAPISpec } from "../types/schema.types"

/**
 * Custom hook to fetch and parse the database schema from Supabase OpenAPI spec.
 *
 * @returns A React Query object containing the parsed DatabaseSchema.
 * @throws Error if credentials are missing or if the fetch fails.
 */
export function useSchema() {
  const { credentials } = useConnectionStore()

  return useQuery<DatabaseSchema>({
    queryKey: ["schema", credentials?.url],
    queryFn: async () => {
      if (!credentials?.url || !credentials?.apiKey) {
        throw new Error("Missing credentials")
      }

      // Remove trailing slash if present
      const baseUrl = credentials.url.replace(/\/$/, "")

      // Fetch OpenAPI spec from Supabase REST API
      const response = await fetch(
        `${baseUrl}/rest/v1/?apikey=${credentials.apiKey}`
      )

      if (!response.ok) {
        throw new Error(`Failed to fetch schema: ${response.statusText}`)
      }

      const spec: OpenAPISpec = await response.json()
      return parseOpenAPISpec(spec)
    },
    enabled: !!credentials?.url && !!credentials?.apiKey,
    staleTime: 1000 * 60 * 5, // Cache schema for 5 minutes
    retry: 1,
  })
}
