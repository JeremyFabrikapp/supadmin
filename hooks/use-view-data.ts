import { useQuery } from "@tanstack/react-query"
import { useConnectionStore } from "@/lib/stores/connection-store"
import { createSupabaseClient } from "@/lib/supabase/client-factory"

export interface ViewData {
  rows: Record<string, any>[]
  columns: string[]
}

/**
 * Hook to fetch data from a SQL view using Supabase client
 * Views can be queried exactly like tables in Supabase
 */
export function useViewData(
  viewName: string | undefined,
  limit: number = 1000
) {
  const credentials = useConnectionStore(state => state.credentials)

  return useQuery<ViewData>({
    queryKey: ["view-data", viewName, limit],
    queryFn: async () => {
      if (!credentials || !viewName) {
        throw new Error("Missing credentials or view name")
      }

      // Create Supabase client
      const supabase = createSupabaseClient(credentials)

      // Query the view using Supabase client
      const { data, error } = await supabase
        .from(viewName)
        .select("*")
        .limit(limit)

      if (error) {
        throw new Error(error.message || "Failed to query view")
      }

      if (!data || data.length === 0) {
        return {
          rows: [],
          columns: [],
        }
      }

      // Extract column names from the first row
      const columns = Object.keys(data[0])

      return {
        rows: data,
        columns,
      }
    },
    enabled: !!credentials && !!viewName,
    staleTime: 60 * 1000, // Cache for 1 minute
    retry: 1,
  })
}
