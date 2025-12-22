"use client"

/**
 * Supabase migration management page
 * Displays migration history from supabase_migrations.schema_migrations
 */

import { useMigrations } from "@supadmin/hooks/storage"
import { Button } from "@supadmin/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@supadmin/ui/card"
import { FileCode, Calendar, RefreshCw, AlertCircle, Database } from "lucide-react"

export default function MigrationsPage() {
  const { migrations, isLoading, error, refetch, tableExists } = useMigrations()

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "Unknown date"
    return new Date(dateString).toLocaleString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (!tableExists && !isLoading) {
    return (
      <div className="h-full p-6">
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <CardTitle className="text-yellow-900">Migration table not found</CardTitle>
            </div>
            <CardDescription className="text-yellow-800">
              Table <code className="bg-yellow-100 px-1 py-0.5 rounded">supabase_migrations.schema_migrations</code> does not exist in this database.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-yellow-700">
              <p>This can happen if:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>The Supabase project does not use the migration system</li>
                <li>No migration has been applied yet</li>
                <li>The <code className="bg-yellow-100 px-1 py-0.5 rounded">supabase_migrations</code> schema has been deleted</li>
              </ul>
              <p className="mt-4">
                To use Supabase migrations, refer to the <a href="https://supabase.com/docs/guides/cli/local-development" target="_blank" rel="noopener noreferrer" className="underline font-medium">official documentation</a>.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-full p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Migrations</h1>
          <p className="text-muted-foreground mt-1">
            Database migration history
          </p>
        </div>
        <Button onClick={refetch} disabled={isLoading} variant="outline">
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Applied migrations ({migrations.length})
          </CardTitle>
          <CardDescription>
            List of schema migrations in reverse chronological order
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading migrations...</p>
              </div>
            </div>
          ) : migrations.length === 0 ? (
            <div className="text-center py-12">
              <FileCode className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-muted-foreground">No migration found</p>
              <p className="text-sm text-muted-foreground mt-2">
                Migrations will appear here once applied
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {migrations.map((migration, index) => (
                <Card key={migration.version} className="border-l-4 border-l-primary">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-base font-mono">
                          {migration.version}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(migration.applied_at)}
                        </CardDescription>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Migration #{migrations.length - index}
                      </span>
                    </div>
                  </CardHeader>
                  {migration.statements && migration.statements.length > 0 && (
                    <CardContent>
                      <details className="group">
                        <summary className="cursor-pointer text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-2">
                          <FileCode className="h-4 w-4" />
                          View SQL statements ({migration.statements.length})
                        </summary>
                        <div className="mt-3 space-y-2">
                          {migration.statements.map((statement, idx) => (
                            <pre key={idx} className="bg-gray-50 p-3 rounded-md text-xs overflow-x-auto border">
                              <code>{statement}</code>
                            </pre>
                          ))}
                        </div>
                      </details>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {migrations.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-2">
              <Database className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-blue-900">About migrations</p>
                <p className="text-blue-700 mt-1">
                  Migrations are managed by the Supabase CLI. To create a new
                  migration, use{" "}
                  <code className="bg-blue-100 px-1 py-0.5 rounded">
                    supabase migration new
                  </code>
                  .
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
