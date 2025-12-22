import React from "react"
import { Trash2, Edit, Eye } from "lucide-react"
import { Button } from "@supadmin/ui/button"
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from '../ui/dropdown-menu';

// If DropdownMenu components don't exist yet, we use a simplified version for now
// or just use direct buttons if space allows

interface RowActionsProps {
  onDelete: () => void
  onEdit: () => void
  onView: () => void
  isDeleting: boolean
}

export function RowActions({
  onDelete,
  onEdit,
  onView,
  isDeleting,
}: RowActionsProps) {
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-gray-500 hover:text-gray-700 hover:bg-gray-50"
        onClick={onView}
        title="View details"
      >
        <Eye className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
        onClick={onEdit}
        title="Edit row"
      >
        <Edit className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
        onClick={onDelete}
        disabled={isDeleting}
        title="Delete row"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}
