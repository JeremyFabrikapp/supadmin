import { ColumnDefinition } from "../../types/schema.types"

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
  // 1. Gestion des NULLs
  if (value === null || value === undefined || value === "") {
    if (!column.isNullable) {
      return "Cette valeur est requise"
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
      return "Doit être un nombre valide"
    }

    if (type.includes("int")) {
      if (!Number.isInteger(num)) {
        return "Doit être un nombre entier"
      }
    }
    return null
  }

  // Boolean
  if (["boolean", "bool"].includes(type)) {
    // En général géré par un checkbox, mais au cas où
    if (typeof value !== "boolean" && value !== "true" && value !== "false") {
      return "Doit être un booléen"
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
      return "JSON invalide"
    }
  }

  // Dates & Timestamps
  if (["timestamp", "timestamptz", "date", "time", "timetz"].includes(type)) {
    const date = new Date(value)
    if (isNaN(date.getTime())) {
      return "Date invalide"
    }
    return null
  }

  // UUID
  if (type === "uuid") {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(String(value))) {
      return "UUID invalide"
    }
    return null
  }

  // Text validation (length check if specified in format usually, but here just basic)
  // TODO: Add specific text constraints if available in ColumnDefinition

  return null
}

/**
 * Formate une valeur pour l'affichage
 */
/**
 * Formats a cell value for display in the grid.
 * Handles complex types like JSON, Boolean, and Dates.
 *
 * @param value - The raw value from the database
 * @param type - The column type
 * @returns Formatted string for display
 */
export const formatColumnValue = (value: any, type: string): string => {
  if (value === null || value === undefined) return "NULL"

  if (type === "json" || type === "jsonb") {
    return typeof value === "object" ? JSON.stringify(value) : String(value)
  }

  // Handle arrays (e.g. text[]) or generic objects that aren't dates
  if (typeof value === "object" && !(value instanceof Date)) {
    return JSON.stringify(value)
  }

  if (type === "boolean" || type === "bool") {
    return value ? "true" : "false"
  }

  if (["timestamp", "timestamptz"].includes(type)) {
    return new Date(value).toLocaleString()
  }

  if (["date"].includes(type)) {
    return new Date(value).toLocaleDateString()
  }

  return String(value)
}

/**
 * Prépare la valeur pour l'envoi à l'API (parsing)
 */
/**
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
