import React, { useEffect } from "react"
import { Filter, X, Plus, Check } from "lucide-react"
import { TableDefinition } from "@supadmin/types"
import { FilterState, FilterOperator } from "@supadmin/types"
import { Button } from "@supadmin/ui/button"
import { Input } from "@supadmin/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@supadmin/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@supadmin/ui/select"
import { Badge } from "@supadmin/ui/badge"

interface FilterPanelProps {
  table: TableDefinition
  filters: FilterState[]
  onFiltersChange: (filters: FilterState[]) => void
}

const OPERATORS: { label: string; value: FilterOperator }[] = [
  { label: "Is equal to", value: "eq" },
  { label: "Is not equal to", value: "neq" },
  { label: "Contains", value: "ilike" }, // Using ilike for case-insensitive 'contains' usually
  { label: "Greater than", value: "gt" },
  { label: "Greater than or equal to", value: "gte" },
  { label: "Less than", value: "lt" },
  { label: "Less than or equal to", value: "lte" },
]

export function FilterPanel({
  table,
  filters,
  onFiltersChange,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [localFilters, setLocalFilters] = React.useState<FilterState[]>([])

  // Reset local filters when opening the panel
  useEffect(() => {
    if (isOpen) {
      setLocalFilters([...filters])
    }
  }, [isOpen, filters])

  const addFilter = () => {
    setLocalFilters([
      ...localFilters,
      {
        column: table.columns[0]?.name || "",
        operator: "eq",
        value: "",
      },
    ])
  }

  const removeFilter = (index: number) => {
    const newFilters = [...localFilters]
    newFilters.splice(index, 1)
    setLocalFilters(newFilters)
  }

  const updateFilter = (
    index: number,
    field: keyof FilterState,
    value: any
  ) => {
    const newFilters = [...localFilters]
    newFilters[index] = { ...newFilters[index], [field]: value } as FilterState
    setLocalFilters(newFilters)
  }

  const applyFilters = () => {
    // Filter out incomplete filters if necessary, or just send them
    // For now we send them all, user is responsible for valid input
    onFiltersChange(localFilters)
    setIsOpen(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 border-dashed">
          <Filter className="mr-2 h-4 w-4" />
          Filters
          {filters.length > 0 && (
            <Badge
              variant="secondary"
              className="ml-2 rounded-sm px-1 font-normal"
            >
              {filters.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[450px] p-4" align="start">
        <div className="space-y-4">
          <h4 className="font-medium leading-none">Filters</h4>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {localFilters.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No active filter
              </p>
            ) : (
              localFilters.map((filter, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Select
                    value={filter.column}
                    onValueChange={val => updateFilter(index, "column", val)}
                  >
                    <SelectTrigger className="w-[140px] h-8 text-xs">
                      <SelectValue placeholder="Column" />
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
                    value={filter.operator}
                    onValueChange={val => updateFilter(index, "operator", val)}
                  >
                    <SelectTrigger className="w-[140px] h-8 text-xs">
                      <SelectValue placeholder="Operator" />
                    </SelectTrigger>
                    <SelectContent>
                      {OPERATORS.map(op => (
                        <SelectItem key={op.value} value={op.value}>
                          {op.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input
                    value={filter.value}
                    onChange={e => updateFilter(index, "value", e.target.value)}
                    className="h-8 text-xs flex-1 min-w-[80px]"
                    placeholder="Value..."
                  />

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => removeFilter(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={addFilter}
            >
              <Plus className="mr-2 h-4 w-4" /> Add filter
            </Button>
            <Button size="sm" className="flex-1" onClick={applyFilters}>
              <Check className="mr-2 h-4 w-4" /> Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
