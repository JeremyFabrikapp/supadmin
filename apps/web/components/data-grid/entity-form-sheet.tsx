import React, { useEffect, useState } from "react"
import { TableDefinition } from "@supadmin/types"
import { DataRow } from "@supadmin/types"
import { parseValueForApi } from "@supadmin/lib/validation"
import { Button } from "@supadmin/ui/button"
import { Input } from "@supadmin/ui/input"
import { Label } from "@supadmin/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@supadmin/ui/sheet"
import { Save } from "lucide-react"

interface EntityFormSheetProps {
  table: TableDefinition
  onSave: (data: DataRow) => Promise<void>
  isSaving: boolean
  initialData?: DataRow | null
  trigger?: React.ReactNode
  isOpen?: boolean
  onOpenChange?: (open: boolean) => void
  mode?: "add" | "edit" | "view"
}

export function EntityFormSheet({
  table,
  onSave,
  isSaving,
  initialData,
  trigger,
  isOpen: externalIsOpen,
  onOpenChange: externalOnOpenChange,
  mode = "add",
}: EntityFormSheetProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false)
  const [formData, setFormData] = useState<Record<string, string>>({})

  const isControlled = externalIsOpen !== undefined
  const isOpen = isControlled ? externalIsOpen : internalIsOpen
  const setIsOpen = isControlled
    ? externalOnOpenChange || (() => {})
    : setInternalIsOpen

  useEffect(() => {
    if (isOpen && initialData) {
      // Pre-fill the form with existing data
      const newFormData: Record<string, string> = {}
      table.columns.forEach(col => {
        if (
          initialData[col.name] !== undefined &&
          initialData[col.name] !== null
        ) {
          const val = initialData[col.name]
          newFormData[col.name] =
            typeof val === "object" ? JSON.stringify(val, null, 2) : String(val)
        }
      })
      setFormData(newFormData)
    } else if (isOpen && mode === "add") {
      setFormData({})
    }
  }, [isOpen, initialData, table.columns, mode])

  const handleChange = (column: string, value: string) => {
    setFormData(prev => ({ ...prev, [column]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === "view") return

    const rowData: DataRow = {}

    table.columns.forEach(col => {
      const rawValue = formData[col.name]
      if (rawValue !== undefined && rawValue !== "") {
        rowData[col.name] = parseValueForApi(rawValue, col.type)
      }
    })

    await onSave(rowData)
    setIsOpen(false)
    if (mode === "add") {
      setFormData({})
    }
  }

  let title = `Edit ${table.name}`
  let description = "Modify the fields to update the entry."

  if (mode === "add") {
    title = `Add to ${table.name}`
    description = "Fill in the fields to create a new entry."
  } else if (mode === "view") {
    title = `Details of ${table.name}`
    description = "Complete information about the entry."
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent className="w-full sm:max-w-md flex flex-col h-full">
        <SheetHeader className="pb-4 border-b">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex-1 flex flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-2">
            {table.columns.map(col => {
              const isAuto =
                col.defaultValue &&
                typeof col.defaultValue === "string" &&
                col.defaultValue.includes("nextval")

              if (isAuto && mode === "add") {
                return null
              }

              return (
                <div key={col.name} className="space-y-2">
                  <Label htmlFor={col.name} className="flex items-center gap-2">
                    {col.name}
                    {col.isPrimaryKey && (
                      <span className="text-xs text-yellow-600 bg-yellow-100 px-1 rounded">
                        PK
                      </span>
                    )}
                    {!col.isNullable && mode === "add" && !col.defaultValue && (
                      <span className="text-xs text-red-500">*</span>
                    )}
                  </Label>
                  <Input
                    id={col.name}
                    placeholder={col.type}
                    value={formData[col.name] || ""}
                    onChange={e => handleChange(col.name, e.target.value)}
                    disabled={
                      mode === "view" || (col.isPrimaryKey && mode === "edit")
                    }
                    className={mode === "view" ? "bg-muted/50" : ""}
                  />
                  <p className="text-xs text-muted-foreground">
                    Type: {col.type}{" "}
                    {col.defaultValue !== undefined
                      ? `(Default: ${col.defaultValue})`
                      : ""}
                  </p>
                </div>
              )
            })}
          </div>

          <SheetFooter className="pt-4 border-t mt-auto">
            {mode === "view" ? (
              <Button type="button" onClick={() => setIsOpen(false)}>
                Close
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving} className="gap-2">
                  {isSaving ? (
                    "Saving..."
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {mode === "add" ? "Create" : "Save"}
                    </>
                  )}
                </Button>
              </>
            )}
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
