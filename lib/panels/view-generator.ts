import { PanelQueryAnalyzer } from "./analyzer"
import { sanitizeSql } from "@/lib/utils/sanitize-sql"

export interface GeneratedView {
  viewName: string
  query: string
  description: string
  originalQuery: string
}

/**
 * Generates database views from complex panel queries
 * Similar to RpcFunctionGenerator but creates views instead
 */
export class ViewGenerator {
  /**
   * Generate a view name from panel ID
   */
  static generateViewName(panelId: string): string {
    // Convert panel ID to a valid PostgreSQL identifier
    const cleanId = panelId.replace(/-/g, "_").toLowerCase()
    return `panel_view_${cleanId}`
  }

  /**
   * Convert a complex query into a CREATE VIEW statement
   */
  static generateView(
    panelId: string,
    query: string,
    title?: string
  ): GeneratedView | null {
    // Sanitize the query first to fix any split keywords
    const sanitizedQuery = sanitizeSql(query)
    const analysis = PanelQueryAnalyzer.analyzeQuery(sanitizedQuery)

    // Only generate views for complex queries
    if (!analysis.isComplex) {
      return null
    }

    const viewName = this.generateViewName(panelId)
    const description = title
      ? `View for panel: ${title}`
      : `Auto-generated view for panel ${panelId}`

    // Clean up the query for use in a view
    let cleanQuery = sanitizedQuery.trim()

    // Remove trailing semicolon if present
    if (cleanQuery.endsWith(";")) {
      cleanQuery = cleanQuery.slice(0, -1)
    }

    // Create the CREATE VIEW statement
    const createViewQuery = `CREATE OR REPLACE VIEW ${viewName} WITH (security_invoker = true) AS\n${cleanQuery}`

    return {
      viewName,
      query: createViewQuery,
      description,
      originalQuery: query,
    }
  }

  /**
   * Check if a query needs a view (is complex)
   */
  static needsView(query: string): boolean {
    const analysis = PanelQueryAnalyzer.analyzeQuery(query)
    return analysis.isComplex
  }

  /**
   * Extract column names from a SELECT query
   * This helps determine what columns the view will expose
   */
  static extractColumns(query: string): string[] {
    const analysis = PanelQueryAnalyzer.analyzeQuery(query)
    const columns: string[] = []

    // Extract from SELECT clause
    const selectMatch = query.match(/SELECT\s+([\s\S]+?)\s+FROM/i)
    if (selectMatch && selectMatch[1]) {
      const selectClause = selectMatch[1]

      // Handle simple column names and aliases
      const columnParts = selectClause.split(",").map(part => part.trim())

      for (const part of columnParts) {
        // Extract alias if present (e.g., "count(*) as total" -> "total")
        const aliasMatch = part.match(/\s+as\s+(\w+)$/i)
        if (aliasMatch && aliasMatch[1]) {
          columns.push(aliasMatch[1])
        } else if (part !== "*") {
          // Extract column name from expressions
          const columnMatch = part.match(/(\w+)(?:\s*\(|$)/)
          if (columnMatch && columnMatch[1]) {
            columns.push(columnMatch[1])
          }
        }
      }
    }

    // Also include GROUP BY columns as they'll be in the result
    if (analysis.groupByColumns) {
      columns.push(...analysis.groupByColumns)
    }

    // Remove duplicates
    return [...new Set(columns)]
  }
}
