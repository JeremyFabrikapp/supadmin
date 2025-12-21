import React from "react"
import { Search, X } from "lucide-react"
import { TableDefinition } from "../../types/schema.types"
import { FilterState, SortState } from "../../types/data.types"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { FilterPanel } from "./filter-panel"
import { SortPanel } from "./sort-panel"

interface DataGridToolbarProps {
  table: TableDefinition
  filters: FilterState[]
  onFiltersChange: (filters: FilterState[]) => void
  sort: SortState | null
  onSortChange: (sort: SortState | null) => void
  searchTerm: string
  onSearchChange: (value: string) => void
  children?: React.ReactNode
}

export function DataGridToolbar({
  table,
  filters,
  onFiltersChange,
  sort,
  onSortChange,
  searchTerm,
  onSearchChange,
  children,
}: DataGridToolbarProps) {
  return (
    <div className="flex items-center justify-between p-4 border-b bg-background">
      <div className="flex flex-1 items-center space-x-2">
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={e => onSearchChange(e.target.value)}
            className="pl-8 h-8 w-[150px] lg:w-[250px]"
          />
        </div>

        <FilterPanel
          table={table}
          filters={filters}
          onFiltersChange={onFiltersChange}
        />

        <SortPanel table={table} sort={sort} onSortChange={onSortChange} />

        {(filters.length > 0 || sort || searchTerm) && (
          <Button
            variant="ghost"
            onClick={() => {
              onFiltersChange([])
              onSortChange(null)
              onSearchChange("")
            }}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <X className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}
