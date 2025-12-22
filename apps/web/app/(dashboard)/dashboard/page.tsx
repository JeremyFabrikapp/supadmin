"use client"

import { useSearchParams } from "next/navigation"
import { Database, Loader2, AlertCircle } from "lucide-react"
import { useSchema } from "@supadmin/hooks/database"
import { DataGrid } from "../../../components/data-grid/data-grid"
import { Button } from "@supadmin/ui/button"

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const tableName = searchParams.get("table")
  const { data: schema, isLoading, error, refetch } = useSchema()

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle className="h-6 w-6" />
          <h2 className="text-lg font-semibold">Loading Error</h2>
        </div>
        <p className="text-muted-foreground">
          Unable to load database schema.
        </p>
        <Button onClick={() => refetch()}>Retry</Button>
      </div>
    )
  }

  if (!tableName) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-4 text-center text-muted-foreground">
        <div className="bg-muted/50 p-4 rounded-full mb-4">
          <Database className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-1">
          Select a table
        </h2>
        <p className="text-sm max-w-sm">
          Use the side menu to navigate between your database tables.
        </p>
      </div>
    )
  }

  const table = schema?.tables.find(t => t.name === tableName)

  if (!table) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <AlertCircle className="h-6 w-6" />
          <h2 className="text-lg font-semibold">Table not found</h2>
        </div>
        <p className="text-muted-foreground">
          Table "{tableName}" does not exist in the current schema.
        </p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-background overflow-hidden">
      <DataGrid table={table} />
    </div>
  )
}
