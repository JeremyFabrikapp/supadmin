import React, { useState } from "react"
import { TableDefinition, ColumnDefinition } from "../../types/schema.types"
import { useTableData } from "../../hooks/use-table-data"
import { FilterState, SortState } from "../../types/data.types"
import { CellEditor } from "./cell-editor"
import { RowActions } from "./row-actions"
import { EntityFormSheet } from "./entity-form-sheet"
import { DataGridToolbar } from "./data-grid-toolbar"
import { formatColumnValue } from "../../lib/validation/data-validators"
import { Plus } from "lucide-react"
import {
  Loader2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RefreshCw,
} from "lucide-react"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { toast } from "sonner"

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

  // État pour la sheet d'édition
  const [activeRow, setActiveRow] = useState<any | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [sheetMode, setSheetMode] = useState<"edit" | "view">("edit")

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
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette ligne ?")) return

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

  if (error) {
    return (
      <div className="p-8 text-center text-red-500 bg-red-50 rounded-lg">
        <p className="font-bold">Erreur de chargement des données</p>
        <p>{error instanceof Error ? error.message : "Erreur inconnue"}</p>
        <Button
          variant="outline"
          onClick={() => window.location.reload()}
          className="mt-4"
        >
          Réessayer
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
          {totalCount} enregistrement{totalCount > 1 ? "s" : ""}
        </div>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => setPageIndex(0)}
          title="Rafraîchir"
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
              Ajouter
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

        <table className="w-full text-sm border-collapse">
          <thead className="bg-muted sticky top-0 z-20 shadow-sm">
            <tr>
              <th className="w-10 border-b bg-muted p-2 sticky left-0 z-30 border-r"></th>
              {table.columns.map(col => (
                <th
                  key={col.name}
                  className="h-10 border-b px-4 text-left align-middle font-medium text-muted-foreground min-w-[150px] select-none cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => handleSort(col.name)}
                >
                  <div className="flex items-center gap-2 justify-between">
                    <div className="flex items-center gap-2">
                      {col.isPrimaryKey && (
                        <span
                          className="text-[10px] font-medium text-yellow-600 bg-yellow-50 px-1 rounded border border-yellow-200"
                          title="Primary Key"
                        >
                          PK
                        </span>
                      )}
                      <span className="font-medium text-foreground">
                        {col.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-normal text-muted-foreground/50 font-mono">
                        {col.type}
                      </span>
                      {sort?.column === col.name ? (
                        sort.direction === "asc" ? (
                          <ArrowUp className="w-3 h-3 text-primary" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-primary" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 opacity-0 group-hover:opacity-50" />
                      )}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && !isLoading ? (
              <tr>
                <td
                  colSpan={table.columns.length + 1}
                  className="p-8 text-center text-muted-foreground"
                >
                  Aucune donnée trouvée
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => {
                const rowId = getRowId(row)
                return (
                  <tr
                    key={rowId || rowIndex}
                    className="hover:bg-muted/30 group"
                  >
                    <td className="p-1 border-b border-r text-center bg-background sticky left-0 z-10">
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

                      return (
                        <td
                          key={`${rowId}-${col.name}`}
                          className={`p-2 border-b border-r last:border-r-0 relative min-w-[150px] max-w-[300px] ${
                            isEditing ? "overflow-visible" : ""
                          }`}
                          onDoubleClick={() => {
                            // Empêcher l'édition des PKs pour l'instant pour simplifier
                            // if (col.isPrimaryKey) return;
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
                              className="w-full h-full cursor-text truncate"
                              title={String(cellValue)}
                            >
                              {formatColumnValue(cellValue, col.type)}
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
          Page {pageIndex + 1} sur {Math.max(1, totalPages)}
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
