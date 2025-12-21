import type { Panel } from "@/types/panel"
import type { SupabaseCredentials } from "@/types/connection.types"
import { getPanelAdapter, type PanelDataResult } from "./adapters"
import { createSupabaseClient } from "@/lib/supabase/client-factory"

/**
 * Panel Executor - Simplified version using adapters
 * Handles execution of panels from different source types
 */
export class PanelExecutor {
  /**
   * Execute a panel using the appropriate adapter
   */
  static async executePanel(
    panel: Panel,
    credentials: SupabaseCredentials
  ): Promise<PanelDataResult> {
    try {
      // Create Supabase client
      const supabase = createSupabaseClient(credentials)

      // Get the appropriate adapter for the panel source type
      const adapter = getPanelAdapter(panel)

      // Execute the panel, passing credentials for adapters that need them (like InlineQueryAdapter)
      return await adapter.execute(panel, supabase, credentials)
    } catch (error) {
      console.error("[PanelExecutor] Execution failed:", error)
      return {
        data: [],
        columns: [],
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }
}
