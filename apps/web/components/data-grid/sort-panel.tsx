import React from "react"
import { ArrowUpDown, X, Plus } from "lucide-react"
import { TableDefinition } from "@supadmin/types"
import { SortState } from "@supadmin/types"
import { Button } from "@supadmin/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@supadmin/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@supadmin/ui/select"
import { Badge } from "@supadmin/ui/badge"

interface SortPanelProps {
  table: TableDefinition
  sort: SortState | null
  onSortChange: (sort: SortState | null) => void
}

export function SortPanel({ table, sort, onSortChange }: SortPanelProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  // Currently supporting single column sort
  // If no sort is active, default to first column asc when creating new sort
  const handleCreateSort = () => {
    onSortChange({
      column: table.columns[0]?.name || "",
      direction: "asc",
    })
  }

  const handleColumnChange = (column: string) => {
    if (sort) {
      onSortChange({ ...sort, column })
    } else {
      onSortChange({ column, direction: "asc" })
    }
  }

  const handleDirectionChange = (direction: "asc" | "desc") => {
    if (sort) {
      onSortChange({ ...sort, direction })
    }
  }

  const handleClearSort = () => {
    onSortChange(null)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 border-dashed">
          <ArrowUpDown className="mr-2 h-4 w-4" />
          Trier
          {sort && (
            <Badge
              variant="secondary"
              className="ml-2 rounded-sm px-1 font-normal"
            >
              1
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-4" align="start">
        <div className="space-y-4">
          <h4 className="font-medium leading-none">Tri</h4>
          <div className="space-y-2">
            {!sort ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Aucun tri actif
              </p>
            ) : (
              <div className="flex items-center gap-2">
                <Select value={sort.column} onValueChange={handleColumnChange}>
                  <SelectTrigger className="w-[180px] h-8 text-xs">
                    <SelectValue placeholder="Colonne" />
                  </SelectTrigger>
                  <SelectContent>
                    {table.columns.map(col => (
                      <SelectItem key={col.name} value={col.name}>
                        {col.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={sort.direction}
                  onValueChange={val =>
                    handleDirectionChange(val as "asc" | "desc")
                  }
                >
                  <SelectTrigger className="w-[120px] h-8 text-xs">
                    <SelectValue placeholder="Direction" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asc">Croissant</SelectItem>
                    <SelectItem value="desc">Décroissant</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleClearSort}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
          {!sort && (
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleCreateSort}
            >
              <Plus className="mr-2 h-4 w-4" /> Ajouter un tri
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
