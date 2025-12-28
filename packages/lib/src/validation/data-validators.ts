import { ColumnDefinition } from "@supadmin/types"

/**
 * Valide une valeur pour une colonne spécifique en fonction de son type PostgreSQL
 */
/**
 * Validates a value against a column definition (PostgreSQL type).
 *
 * @param value - The value to validate
 * @param column - The column definition containing type information
 * @returns Error message string if invalid, null if valid
 */
export const validateColumnValue = (
  value: any,
  column: ColumnDefinition
): string | null => {
  // 1. Handle NULLs
  if (value === null || value === undefined || value === "") {
    if (!column.isNullable) {
      return "This value is required"
    }
    return null
  }

  // 2. Validation par type
  const type = column.type.toLowerCase()

  // Numeric types
  if (
    [
      "integer",
      "bigint",
      "smallint",
      "decimal",
      "numeric",
      "real",
      "double precision",
      "int4",
      "int8",
      "float4",
      "float8",
    ].includes(type)
  ) {
    const num = Number(value)
    if (isNaN(num)) {
      return "Must be a valid number"
    }

    if (type.includes("int")) {
      if (!Number.isInteger(num)) {
        return "Must be an integer"
      }
    }
    return null
  }

  // Boolean
  if (["boolean", "bool"].includes(type)) {
    // Usually handled by a checkbox, but just in case
    if (typeof value !== "boolean" && value !== "true" && value !== "false") {
      return "Must be a boolean"
    }
    return null
  }

  // JSON
  if (["json", "jsonb"].includes(type)) {
    if (typeof value === "object") return null
    try {
      JSON.parse(value)
      return null
    } catch (e) {
      return "Invalid JSON"
    }
  }

  // Dates & Timestamps
  if (["timestamp", "timestamptz", "date", "time", "timetz"].includes(type)) {
    const date = new Date(value)
    if (isNaN(date.getTime())) {
      return "Invalid date"
    }
    return null
  }

  // UUID
  if (type === "uuid") {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(String(value))) {
      return "Invalid UUID"
    }
    return null
  }

  // Text validation (length check if specified in format usually, but here just basic)
  // TODO: Add specific text constraints if available in ColumnDefinition

  return null
}

/**
 * Formats a relative time string (e.g., "2 hours ago", "in 3 days")
 */
export const formatRelativeTime = (date: Date): string => {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffWeek = Math.floor(diffDay / 7)
  const diffMonth = Math.floor(diffDay / 30)

  if (diffSec < 60) return "just now"
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHour < 24) return `${diffHour}h ago`
  if (diffDay < 7) return `${diffDay}d ago`
  if (diffWeek < 4) return `${diffWeek}w ago`
  if (diffMonth < 12) return `${diffMonth}mo ago`
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

/**
 * Formats a short date/time string
 */
const formatShortDateTime = (date: Date): string => {
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()
  const isThisYear = date.getFullYear() === now.getFullYear()
  
  if (isToday) {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  }
  if (isThisYear) {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" })
}

/**
 * Truncates a UUID to show first 8 characters
 */
const truncateUUID = (uuid: string): string => {
  if (uuid.length === 36 && uuid.includes("-")) {
    return uuid.substring(0, 8) + "…"
  }
  return uuid
}

/**
 * Checks if a string looks like a UUID
 */
const isUUID = (value: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}

/**
 * Formats a cell value for display in the grid.
 * Handles complex types like JSON, Boolean, and Dates.
 *
 * @param value - The raw value from the database
 * @param type - The column type
 * @returns Formatted string for display
 */
export const formatColumnValue = (value: any, type: string): string => {
  if (value === null || value === undefined) return "∅" // null indicator

  if (type === "json" || type === "jsonb") {
    if (typeof value === "object") {
      const str = JSON.stringify(value)
      return str.length > 50 ? str.substring(0, 47) + "…" : str
    }
    return String(value)
  }

  // Handle arrays (e.g. text[]) or generic objects that aren't dates
  if (typeof value === "object" && !(value instanceof Date)) {
    const str = JSON.stringify(value)
    return str.length > 50 ? str.substring(0, 47) + "…" : str
  }

  if (type === "boolean" || type === "bool") {
    return value ? "✓" : "✗"
  }

  // UUID - truncate for display
  if (type === "uuid" || (typeof value === "string" && isUUID(value))) {
    return truncateUUID(String(value))
  }

  if (["timestamp", "timestamptz"].includes(type)) {
    const date = new Date(value)
    return formatShortDateTime(date)
  }

  if (["date"].includes(type)) {
    const date = new Date(value)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  // Format large numbers with separators
  if (["integer", "bigint", "smallint", "int4", "int8"].includes(type)) {
    const num = Number(value)
    if (!isNaN(num)) {
      return num.toLocaleString()
    }
  }

  return String(value)
}

/**
 * Returns extended formatting info for advanced cell rendering
 */
export interface FormattedValue {
  display: string
  fullValue: string
  isNull: boolean
  isTruncated: boolean
  align: "left" | "right" | "center"
  fontStyle: "normal" | "mono"
}

export const getFormattedValueInfo = (value: any, type: string): FormattedValue => {
  const isNull = value === null || value === undefined
  const fullValue = isNull ? "" : String(value)
  const display = formatColumnValue(value, type)
  const isTruncated = display.endsWith("…") || (type === "uuid" && !isNull)
  
  // Right-align numbers
  const numericTypes = ["integer", "bigint", "smallint", "int4", "int8", "decimal", "numeric", "real", "double precision", "float4", "float8"]
  const align = numericTypes.includes(type) ? "right" : "left"
  
  // Monospace for UUIDs and IDs
  const fontStyle = type === "uuid" || (typeof value === "string" && isUUID(value)) ? "mono" : "normal"
  
  return { display, fullValue, isNull, isTruncated, align, fontStyle }
}

/**
>>>>+++ REPLACE

 * Parses a string input (from form/grid) into the correct JavaScript type for the API.
 *
 * @param value - The raw string input
 * @param type - The target column type
 * @returns The parsed value ready for Supabase insert/update
 */
export const parseValueForApi = (value: any, type: string): any => {
  if (value === "" || value === null) return null

  if (["integer", "bigint", "smallint", "int4", "int8"].includes(type)) {
    return parseInt(value, 10)
  }

  if (
    [
      "decimal",
      "numeric",
      "real",
      "double precision",
      "float4",
      "float8",
    ].includes(type)
  ) {
    return parseFloat(value)
  }

  if (["json", "jsonb"].includes(type)) {
    return typeof value === "string" ? JSON.parse(value) : value
  }

  return value
}
