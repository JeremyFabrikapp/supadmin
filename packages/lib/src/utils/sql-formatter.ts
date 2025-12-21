import { format } from "sql-formatter"

/**
 * Formats a SQL query using the sql-formatter library
 * configured for PostgreSQL
 */
export function formatSql(sql: string): string {
  try {
    const formatted = format(sql, {
      language: "postgresql",
      keywordCase: "upper",
      linesBetweenQueries: 2,
    })

    // Ensure the query ends with a semicolon for better parser compatibility
    // unless it already has one
    if (!formatted.trim().endsWith(";")) {
      return `${formatted};`
    }

    return formatted
  } catch (error) {
    console.error("Error formatting SQL:", error)
    // Fallback to original SQL if formatting fails
    return sql
  }
}

/**
 * Minifies a SQL query to a single line for compatibility with tools
 * that don't handle newlines well (like sql-to-rest)
 */
export function minifySql(sql: string): string {
  if (!sql) return ""
  return sql
    .replace(/--.*$/gm, "") // Remove comments
    .replace(/[\r\n]+/g, " ") // Replace newlines with space
    .replace(/\s+/g, " ") // Replace multiple spaces with single space
    .trim()
}
