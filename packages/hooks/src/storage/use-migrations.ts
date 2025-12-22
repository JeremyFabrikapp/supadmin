/**
 * Hook to retrieve Supabase migrations
 * Queries the supabase_migrations.schema_migrations table
 */

import { useEffect, useState } from "react"
import { useSqlQuery } from "../database/use-sql-query"

export interface Migration {
  version: string
  name?: string
  statements?: string[]
  applied_at?: string
}

interface UseMigrationsResult {
  migrations: Migration[]
  isLoading: boolean
  error: string | null
  refetch: () => void
  tableExists: boolean
}

export function useMigrations(): UseMigrationsResult {
  const [migrations, setMigrations] = useState<Migration[]>([])
  const [tableExists, setTableExists] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { executeQueryAsync, isLoading } = useSqlQuery()

  const checkAndFetchMigrations = async () => {
    setError(null)

    try {
      // Check if table exists
      const checkTableQuery = `
        SELECT EXISTS (
          SELECT FROM information_schema.tables
          WHERE table_schema = 'supabase_migrations'
          AND table_name = 'schema_migrations'
        ) as exists;
      `

      const checkResult = await executeQueryAsync(checkTableQuery)

      if (checkResult.error) {
        setError(checkResult.error)
        setTableExists(false)
        return
      }

      const exists =
        checkResult.rows[0]?.exists === true ||
        checkResult.rows[0]?.exists === "t"
      setTableExists(exists)

      if (!exists) {
        setMigrations([])
        return
      }

      // Retrieve migrations
      const migrationsQuery = `
        SELECT version, statements, applied_at
        FROM supabase_migrations.schema_migrations
        ORDER BY version DESC;
      `

      const migrationsResult = await executeQueryAsync(migrationsQuery)

      if (migrationsResult.error) {
        setError(migrationsResult.error)
        return
      }

      const migrationsData: Migration[] = migrationsResult.rows.map(
        (row: any) => ({
          version: row.version,
          statements: row.statements,
          applied_at: row.applied_at,
        })
      )

      setMigrations(migrationsData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error retrieving migrations"
      )
    }
  }

  useEffect(() => {
    checkAndFetchMigrations()
  }, [])

  return {
    migrations,
    isLoading,
    error,
    refetch: checkAndFetchMigrations,
    tableExists,
  }
}
