"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { useSchema } from "@supadmin/hooks/database"
import { Button } from "@supadmin/ui/button"
import { Input } from "@supadmin/ui/input"
import { Search, Table, RefreshCw, AlertCircle } from "lucide-react"
import { cn } from "@supadmin/lib/utils"

export function TableNavigation() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { data: schema, isLoading, error, refetch } = useSchema()
  const [search, setSearch] = useState("")

  const currentTable = searchParams.get("table")

  // Determine if we should show this sidebar
  // Show only on /dashboard (main page)
  const isDashboardRoot = pathname === "/dashboard"

  if (!isDashboardRoot) return null

  const filteredTables =
    schema?.tables
      .filter(table =>
        table.name.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => a.name.localeCompare(b.name)) || []

  const isActive = (tableName: string) => currentTable === tableName

  return (
    <div className="flex h-full w-64 flex-col border-r bg-muted/10">
      <div className="flex flex-col gap-4 border-b p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Tables</h2>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => refetch()}
            title="Refresh"
          >
            <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-3 w-3 text-muted-foreground" />
          <Input
            placeholder="Search..."
            className="h-8 pl-8 text-xs"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {isLoading && (
          <div className="p-4 text-center text-xs text-muted-foreground">
            Loading...
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center gap-2 p-4 text-center text-xs text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span>Error loading tables</span>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !error && filteredTables.length === 0 && (
          <div className="p-4 text-center text-xs text-muted-foreground">
            No tables found
          </div>
        )}

        <div className="space-y-1">
          {filteredTables.map(table => (
            <Link
              key={table.name}
              href={`/dashboard?table=${table.name}`}
              className="block"
            >
              <Button
                variant={isActive(table.name) ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start h-8 text-sm font-normal",
                  isActive(table.name) && "bg-secondary font-medium"
                )}
              >
                <Table className="mr-2 h-3 w-3 text-muted-foreground" />
                <span className="truncate">{table.name}</span>
              </Button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
