"use client"

import React from "react"
import { useSchema } from "@supadmin/hooks/database"
import { useNavigationStore } from "@supadmin/lib/stores"
import { Table, Database, Key, Hash, Type, Loader2, Grid } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@supadmin/ui/card"
import { DataGrid } from "./data-grid/data-grid"
import { useState } from "react"
import { Button } from "@supadmin/ui/button"

export function SchemaExplorer() {
  const { data: schema, isLoading, error } = useSchema()
  const { selectedTable, setSelectedTable } = useNavigationStore()
  const [viewMode, setViewMode] = useState<"schema" | "data">("data")

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 text-red-500 bg-red-50 rounded-md">
        <p className="font-medium">Error loading schema</p>
        <p className="text-sm">
          {error instanceof Error ? error.message : "An error occurred"}
        </p>
      </div>
    )
  }

  if (!schema || schema.tables.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No tables found
      </div>
    )
  }

  const selectedTableDef = schema.tables.find(t => t.name === selectedTable)

  return (
    <div className="flex h-full gap-4">
      {/* Table List Sidebar */}
      <Card className="w-64 flex-shrink-0 h-full overflow-hidden flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Database className="w-4 h-4" />
            Tables ({schema.tables.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-2">
          <div className="space-y-0.5">
            {[...schema.tables].sort((a, b) => a.name.localeCompare(b.name)).map(table => (
              <button
                key={table.name}
                onClick={() => setSelectedTable(table.name)}
                className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center gap-2 transition-colors ${
                  selectedTable === table.name
                    ? "bg-primary text-primary-foreground font-medium"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <Table className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{table.name}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Details */}
      <div className="flex-1 h-full overflow-hidden">
        {selectedTableDef ? (
          <Card className="h-full flex flex-col border-none shadow-none">
            <div className="flex items-center justify-between pb-4 border-b mb-4">
              <div>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Table className="w-5 h-5" />
                  {selectedTableDef.name}
                </CardTitle>
                {selectedTableDef.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedTableDef.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex bg-muted p-1 rounded-md">
                  <Button
                    variant={viewMode === "data" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("data")}
                    className="h-7 gap-2 text-xs"
                  >
                    <Grid className="w-3 h-3" /> Data
                  </Button>
                  <Button
                    variant={viewMode === "schema" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("schema")}
                    className="h-7 gap-2 text-xs"
                  >
                    <Table className="w-3 h-3" /> Schema
                  </Button>
                </div>
              </div>
            </div>

            {viewMode === "data" ? (
              <div className="flex-1 overflow-hidden">
                <DataGrid table={selectedTableDef} />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto border rounded-md">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 sticky top-0 z-10">
                    <tr>
                      <th className="text-left p-3 font-medium border-b">
                        Column
                      </th>
                      <th className="text-left p-3 font-medium border-b">
                        Type
                      </th>
                      <th className="text-left p-3 font-medium border-b">
                        Nullable
                      </th>
                      <th className="text-left p-3 font-medium border-b">
                        Default
                      </th>
                      <th className="text-left p-3 font-medium border-b">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {selectedTableDef.columns.map(col => (
                      <tr key={col.name} className="hover:bg-muted/50">
                        <td className="p-3 font-medium flex items-center gap-2">
                          {col.isPrimaryKey && (
                            <Key className="w-3 h-3 text-yellow-500" />
                          )}
                          {col.isForeignKey && (
                            <Hash className="w-3 h-3 text-blue-500" />
                          )}
                          {col.name}
                        </td>
                        <td className="p-3 text-muted-foreground font-mono text-xs">
                          {col.type}
                          {col.format &&
                            col.format !== col.type &&
                            ` (${col.format})`}
                        </td>
                        <td className="p-3">
                          {col.isNullable ? (
                            <span className="text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded">
                              NULL
                            </span>
                          ) : (
                            <span className="text-xs bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded">
                              NOT NULL
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-mono text-xs text-muted-foreground">
                          {col.defaultValue !== undefined
                            ? String(col.defaultValue)
                            : "-"}
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {col.description || "-"}
                          {col.foreignKeyTarget && (
                            <div className="text-xs text-blue-600 mt-0.5">
                              → {col.foreignKeyTarget.table}.
                              {col.foreignKeyTarget.column}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground bg-muted/10 rounded-lg border-2 border-dashed">
            <div className="text-center">
              <Type className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>Select a table to view its structure</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
