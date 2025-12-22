export interface OpenAPIDefinition {
  type: string
  properties?: Record<string, OpenAPIProperty>
  required?: string[]
  format?: string
  description?: string
  default?: any
}

export interface OpenAPIProperty {
  type: string
  format?: string
  default?: any
  description?: string
  $ref?: string
  items?: {
    $ref?: string
    type?: string
  }
}

export interface OpenAPISpec {
  swagger?: string
  openapi?: string
  info: {
    title: string
    description?: string
    version: string
  }
  definitions?: Record<string, OpenAPIDefinition> // Swagger 2.0
  components?: {
    // OpenAPI 3.0
    schemas: Record<string, OpenAPIDefinition>
  }
  paths: Record<string, any>
}

export interface ColumnDefinition {
  name: string
  type: string
  format: string
  isPrimaryKey: boolean
  isNullable: boolean
  defaultValue?: any
  description?: string
  isForeignKey: boolean
  foreignKeyTarget?: {
    table: string
    column: string
  }
}

export interface TableDefinition {
  name: string
  columns: ColumnDefinition[]
  primaryKeys: string[]
  description?: string
}

export interface DatabaseSchema {
  tables: TableDefinition[]
  timestamp: number
}
