import React, { useState } from "react"
import { TableDefinition, ColumnDefinition } from "@supadmin/types"
import { useTableData } from "@supadmin/hooks/database"
import { FilterState, SortState } from "@supadmin/types"
import { CellEditor } from "./cell-editor"
import { RowActions } from "./row-actions"
import { EntityFormSheet } from "./entity-form-sheet"
import { DataGridToolbar } from "./data-grid-toolbar"
import { getFormattedValueInfo } from "@supadmin/lib/validation"
import { Plus, Copy, Check } from "lucide-react"
import {
  Loader2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RefreshCw,
} from "lucide-react"
import { Button } from "@supadmin/ui/button"

interface DataGridProps {
  table: TableDefinition
}

export function DataGrid({ table }: DataGridProps) {
  const [pageIndex, setPageIndex] = useState(0)
  const pageSize = 50
  const [sort, setSort] = useState<SortState | null>(null)
  const [filters, setFilters] = useState<FilterState[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  const [editingCell, setEditingCell] = useState<{
    rowId: string | number
    column: string
  } | null>(null)

  const [activeRow, setActiveRow] = useState<any | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [sheetMode, setSheetMode] = useState<"edit" | "view">("edit")
  const [copiedCell, setCopiedCell] = useState<string | null>(null)

  const {
    data,
    totalCount,
    isLoading,
    error,
    createRow,
    updateRow,
    deleteRow,
    isCreating,
    isDeleting,
  } = useTableData({
    tableName: table.name,
    pagination: { pageIndex, pageSize },
    sort,
    filters,
  })

  const totalPages = Math.ceil(totalCount / pageSize)

  const handleSort = (column: string) => {
    if (sort?.column === column) {
      if (sort.direction === "asc") {
        setSort({ column, direction: "desc" })
      } else {
        setSort(null)
      }
    } else {
      setSort({ column, direction: "asc" })
    }
  }

  const handleSaveCell = async (
    rowId: string | number,
    column: ColumnDefinition,
    newValue: any
  ) => {
    try {
      const pkCol = table.primaryKeys[0] || "id"

      await updateRow({
        id: rowId,
        data: { [column.name]: newValue },
        pkColumn: pkCol,
      })

      setEditingCell(null)
    } catch (e) {
      // Erreur gérée dans le hook
    }
  }

  const handleUpdateRow = async (rowData: any) => {
    try {
      const pkCol = table.primaryKeys[0] || "id"
      const rowId = rowData[pkCol]

      if (!rowId) {
        throw new Error(
          "Impossible de trouver la clé primaire pour la mise à jour"
        )
      }

      // On doit extraire uniquement les champs modifiés ou tout envoyer.
      // Ici on envoie tout le rowData reçu du formulaire.
      // Attention: ne pas envoyer la PK si elle n'a pas changé (Supabase le gère généralement)

      await updateRow({
        id: rowId,
        data: rowData,
        pkColumn: pkCol,
      })

      setActiveRow(null)
      setIsSheetOpen(false)
    } catch (e) {
      console.error("Erreur lors de la mise à jour:", e)
    }
  }

  const handleDeleteRow = async (rowId: string | number) => {
    if (!confirm("Are you sure you want to delete this row?")) return

    const pkCol = table.primaryKeys[0] || "id"
    await deleteRow({ id: rowId, pkColumn: pkCol })
  }

  const handleAddRow = async (newData: any) => {
    await createRow(newData)
  }

  const getRowId = (row: any) => {
    const pk = table.primaryKeys[0] || "id"
    return row[pk]
  }

  const copyToClipboard = async (value: string, cellKey: string) => {
    await navigator.clipboard.writeText(value)
    setCopiedCell(cellKey)
    setTimeout(() => setCopiedCell(null), 1500)
  }

  // Determine numeric column types for right-alignment
  const numericTypes = ["integer", "bigint", "smallint", "int4", "int8", "decimal", "numeric", "real", "double precision", "float4", "float8"]

  if (error) {
    return (
      <div className="p-8 text-center text-red-500 bg-red-50 rounded-lg">
        <p className="font-bold">Error loading data</p>
        <p>{error instanceof Error ? error.message : "Unknown error"}</p>
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
          className="mt-4"
        >
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <DataGridToolbar
        table={table}
        filters={filters}
        onFiltersChange={setFilters}
        sort={sort}
        onSortChange={setSort}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      >
        <div className="text-sm text-muted-foreground mr-2">
          {totalCount} record{totalCount > 1 ? "s" : ""}
        </div>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => setPageIndex(0)}
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        </Button>
        <EntityFormSheet
          table={table}
          onSave={handleAddRow}
          isSaving={isCreating}
          mode="add"
          trigger={
            <Button size="sm" className="h-8 gap-2">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          }
        />
      </DataGridToolbar>

      {/* Edit Sheet (Controlled) */}
      <EntityFormSheet
        table={table}
        onSave={handleUpdateRow}
        isSaving={false} // TODO: add isUpdating state from hook if available
        mode={sheetMode}
        isOpen={isSheetOpen}
        onOpenChange={open => {
          setIsSheetOpen(open)
          if (!open) setActiveRow(null)
        }}
        initialData={activeRow}
      />

      {/* Table Container */}
      <div className="flex-1 overflow-auto relative bg-background">
        {isLoading && (
          <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        <table className="w-full text-sm border-collapse table-fixed">
          <thead className="bg-muted/50 sticky top-0 z-20">
            <tr className="border-b border-border/50">
              <th className="w-12 p-2 bg-muted/50 sticky left-0 z-30 border-r border-border/30"></th>
              {table.columns.map(col => (
                <th
                  key={col.name}
                  className={`h-9 px-3 text-left align-middle font-medium text-muted-foreground select-none cursor-pointer hover:bg-muted/80 transition-colors border-r border-border/30 last:border-r-0 ${
                    numericTypes.includes(col.type) ? "text-right" : ""
                  }`}
                  style={{ width: col.type === "uuid" ? "120px" : col.type === "boolean" || col.type === "bool" ? "80px" : "150px" }}
                  onClick={() => handleSort(col.name)}
                  title={`${col.name} (${col.type})${col.isPrimaryKey ? " - Primary Key" : ""}${col.isNullable ? "" : " - Required"}`}
                >
                  <div className={`flex items-center gap-1.5 ${numericTypes.includes(col.type) ? "justify-end" : "justify-between"}`}>
                    <div className="flex items-center gap-1.5 min-w-0">
                      {col.isPrimaryKey && (
                        <span className="text-[9px] font-semibold text-amber-600 bg-amber-100 px-1 py-0.5 rounded" title="Primary Key">
                          PK
                        </span>
                      )}
                      <span className="font-semibold text-foreground/90 truncate text-xs">
                        {col.name}
                      </span>
                    </div>
                    {sort?.column === col.name ? (
                      sort.direction === "asc" ? (
                        <ArrowUp className="w-3 h-3 text-primary flex-shrink-0" />
                      ) : (
                        <ArrowDown className="w-3 h-3 text-primary flex-shrink-0" />
                      )
                    ) : (
                      <ArrowUpDown className="w-3 h-3 opacity-30 flex-shrink-0" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {data.length === 0 && !isLoading ? (
              <tr>
                <td
                  colSpan={table.columns.length + 1}
                  className="p-8 text-center text-muted-foreground"
                >
                  No data found
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => {
                const rowId = getRowId(row)
                return (
                  <tr
                    key={rowId || rowIndex}
                    className={`group transition-colors hover:bg-primary/5 ${
                      rowIndex % 2 === 0 ? "bg-background" : "bg-muted/20"
                    }`}
                  >
                    <td className="p-1 text-center bg-inherit sticky left-0 z-10 border-r border-border/30">
                      <RowActions
                        onDelete={() => handleDeleteRow(rowId)}
                        onEdit={() => {
                          setActiveRow(row)
                          setSheetMode("edit")
                          setIsSheetOpen(true)
                        }}
                        onView={() => {
                          setActiveRow(row)
                          setSheetMode("view")
                          setIsSheetOpen(true)
                        }}
                        isDeleting={isDeleting}
                      />
                    </td>
                    {table.columns.map(col => {
                      const isEditing =
                        editingCell?.rowId === rowId &&
                        editingCell?.column === col.name
                      const cellValue = row[col.name]
                      const cellKey = `${rowId}-${col.name}`
                      const formatted = getFormattedValueInfo(cellValue, col.type)

                      return (
                        <td
                          key={cellKey}
                          className={`px-3 py-2 border-r border-border/30 last:border-r-0 relative ${
                            isEditing ? "overflow-visible" : "overflow-hidden"
                          } ${formatted.align === "right" ? "text-right" : ""}`}
                          style={{ width: col.type === "uuid" ? "120px" : col.type === "boolean" || col.type === "bool" ? "80px" : "150px" }}
                          onDoubleClick={() => {
                            setEditingCell({ rowId, column: col.name })
                          }}
                        >
                          {isEditing ? (
                            <CellEditor
                              value={cellValue}
                              column={col}
                              rowId={rowId}
                              onSave={val => handleSaveCell(rowId, col, val)}
                              onCancel={() => setEditingCell(null)}
                            />
                          ) : (
                            <div
                              className={`flex items-center gap-1 h-full ${
                                formatted.align === "right" ? "justify-end" : ""
                              }`}
                            >
                              <span
                                className={`truncate ${
                                  formatted.isNull
                                    ? "text-muted-foreground/40 italic text-xs"
                                    : formatted.fontStyle === "mono"
                                    ? "font-mono text-xs text-muted-foreground"
                                    : col.type === "boolean" || col.type === "bool"
                                    ? cellValue
                                      ? "text-emerald-600"
                                      : "text-red-400"
                                    : "text-foreground/90"
                                }`}
                                title={formatted.fullValue || undefined}
                              >
                                {formatted.display}
                              </span>
                              {formatted.isTruncated && !formatted.isNull && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    copyToClipboard(formatted.fullValue, cellKey)
                                  }}
                                  className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-muted rounded flex-shrink-0"
                                  title="Copy full value"
                                >
                                  {copiedCell === cellKey ? (
                                    <Check className="w-3 h-3 text-emerald-500" />
                                  ) : (
                                    <Copy className="w-3 h-3 text-muted-foreground" />
                                  )}
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between p-2 border-t bg-background">
        <div className="text-sm text-muted-foreground">
          Page {pageIndex + 1} of {Math.max(1, totalPages)}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageIndex(p => Math.max(0, p - 1))}
            disabled={pageIndex === 0 || isLoading}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageIndex(p => Math.min(totalPages - 1, p + 1))}
            disabled={pageIndex >= totalPages - 1 || isLoading}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
