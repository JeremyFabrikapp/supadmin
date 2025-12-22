import { useMutation } from "@tanstack/react-query"
import { useConnectionStore } from "@supadmin/lib/stores"
import { isDestructiveQuery } from "@supadmin/lib/api"
import { executeSqlClient } from "@supadmin/lib/api"
import { QueryResult } from "@supadmin/types"
import { useQueryStore } from "@supadmin/lib/stores"

export function useSqlQuery() {
  const { credentials } = useConnectionStore()
  const { addToHistory } = useQueryStore()

  const mutation = useMutation({
    mutationFn: async (query: string): Promise<QueryResult> => {
      if (!credentials) {
        throw new Error("Connection not configured")
      }

      // Basic security check for destructive operations
      if (isDestructiveQuery(query)) {
        // Note: In a real UI, we might want a better confirmation dialog
        // but for the hook logic, we'll let the UI handle the confirmation before calling execute
        // The UI should handle the "Are you sure?" dialog
        // and call this hook only when confirmed.
      }

      const result = await executeSqlClient(query, credentials)

      // Only add successful queries to history
      if (!result.error) {
        addToHistory(query)
      }

      return result
    },
  })

  return {
    executeQuery: mutation.mutate,
    executeQueryAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    data: mutation.data,
    error: mutation.error,
  }
}
