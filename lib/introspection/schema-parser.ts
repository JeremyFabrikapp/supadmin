import {
  OpenAPISpec,
  DatabaseSchema,
  TableDefinition,
  ColumnDefinition,
  OpenAPIDefinition,
} from "../../types/schema.types"

/**
 * Parse the OpenAPI spec from Supabase into a usable DatabaseSchema
 */
/**
 * Parse the OpenAPI spec from Supabase into a usable DatabaseSchema.
 * Iterates through definitions to build a list of tables with their columns, types, and constraints.
 *
 * @param spec - The OpenAPI specification JSON object fetched from Supabase
 * @returns A standardized DatabaseSchema object
 */
export function parseOpenAPISpec(spec: OpenAPISpec): DatabaseSchema {
  const tables: TableDefinition[] = []

  // Handle both Swagger 2.0 (definitions) and OpenAPI 3.0 (components.schemas)
  const definitions = spec.definitions || spec.components?.schemas || {}

  for (const [tableName, definition] of Object.entries(definitions)) {
    // Skip system tables or responses if any
    if (tableName.startsWith("_") || !definition.properties) {
      continue
    }

    const columns: ColumnDefinition[] = []
    const requiredFields = definition.required || []
    const primaryKeys = extractPrimaryKeys(definition)

    for (const [columnName, property] of Object.entries(
      definition.properties
    )) {
      columns.push({
        name: columnName,
        type: property.type || "unknown",
        format: property.format || property.type || "unknown",
        isPrimaryKey: primaryKeys.includes(columnName),
        isNullable: !requiredFields.includes(columnName),
        defaultValue: property.default,
        description: property.description,
        isForeignKey: checkIfForeignKey(property, columnName),
        foreignKeyTarget: extractForeignKeyTarget(property),
      })
    }

    tables.push({
      name: tableName,
      columns,
      primaryKeys,
      description: definition.description,
    })
  }

  return {
    tables,
    timestamp: Date.now(),
  }
}

/**
 * Extract primary keys from description or metadata if available
 * Note: Supabase OpenAPI spec puts PK info in description usually like "Note: This is a Primary Key.<pk/>"
 * or we can infer it from the 'id' column if present and unique constraint
 */
/**
 * Extract primary keys from description or metadata if available.
 * Note: Supabase OpenAPI spec puts PK info in description usually like "Note: This is a Primary Key.<pk/>"
 * or we can infer it from the 'id' column if present and unique constraint.
 *
 * @param definition - The table definition from OpenAPI spec
 * @returns Array of column names that form the primary key
 */
function extractPrimaryKeys(definition: OpenAPIDefinition): string[] {
  const pks: string[] = []

  if (definition.properties) {
    for (const [name, prop] of Object.entries(definition.properties)) {
      if (prop.description && prop.description.includes("<pk/>")) {
        pks.push(name)
      }
    }
  }

  // Fallback: if no PK found, assume 'id' is PK if it exists
  if (
    pks.length === 0 &&
    definition.properties &&
    definition.properties["id"]
  ) {
    pks.push("id")
  }

  return pks
}

/**
 * Check if a property represents a foreign key
 * Note: This is heuristic-based as Supabase OpenAPI doesn't explicitly explicitly tag FKs in a standard way always
 */
/**
 * Check if a property represents a foreign key.
 * Note: This is heuristic-based as Supabase OpenAPI doesn't explicitly tag FKs in a standard way always.
 *
 * @param property - The column property definition
 * @param columnName - Name of the column
 * @returns True if the column appears to be a foreign key
 */
function checkIfForeignKey(property: any, columnName: string): boolean {
  return (
    property.description?.includes("<fk") ||
    (columnName.endsWith("_id") && property.format === "int8")
  ) // Common pattern
}

/**
 * Try to extract target table from FK description or references
 */
/**
 * Try to extract target table from FK description or references.
 * Parses custom XML-like tags if present in the description.
 *
 * @param property - The column property definition
 * @returns Object containing target table and column, or undefined
 */
function extractForeignKeyTarget(
  property: any
): { table: string; column: string } | undefined {
  if (property.description) {
    // Example: "Foreign Key to `public.users.id`<fk table='users' column='id'/>"
    const match = property.description.match(
      /<fk table='([^']+)' column='([^']+)'\/>/
    )
    if (match) {
      return {
        table: match[1],
        column: match[2],
      }
    }
  }
  return undefined
}
