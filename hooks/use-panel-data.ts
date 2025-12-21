import { useQuery } from "@tanstack/react-query"
import { useConnectionStore } from "../lib/stores/connection-store"
import { PanelExecutor } from "../lib/panels/executor"
import type { Panel } from "../types/panel"
import type { PanelDataResult } from "../lib/panels/adapters"

/**
 * Hook to fetch data for a panel
 * Uses the appropriate adapter based on panel source type
 */
export function usePanelData(panel: Panel) {
  const { credentials } = useConnectionStore()

  return useQuery<PanelDataResult>({
    queryKey: [
      "panel-data",
      panel.id,
      panel.sourceType,
      panel.sourceName,
      panel.query,
      panel.functionParameters,
    ],
    queryFn: async () => {
      if (!credentials) {
        throw new Error("Connection not configured")
      }

      // Ensure panel has required fields
      // For query type panels with inline queries, sourceName may be "inline_xxx" and query is required
      const isInlineQuery =
        panel.sourceType === "query" &&
        panel.sourceName?.startsWith("inline_") &&
        panel.query
      if (!panel.sourceType || (!panel.sourceName && !isInlineQuery)) {
        return {
          data: [],
          columns: [],
          error: "Panel configuration incomplete",
        }
      }

      return await PanelExecutor.executePanel(panel, credentials)
    },
    // Enable for regular panels with sourceName, or for inline query panels with a query
    enabled:
      !!credentials &&
      !!panel.sourceType &&
      (!!panel.sourceName || (panel.sourceType === "query" && !!panel.query)),
    refetchOnWindowFocus: true,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })
}
