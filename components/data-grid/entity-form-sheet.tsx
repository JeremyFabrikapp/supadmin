import React, { useEffect, useState } from "react"
import { TableDefinition } from "../../types/schema.types"
import { DataRow } from "../../types/data.types"
import { parseValueForApi } from "../../lib/validation/data-validators"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet"
import { Plus, Save } from "lucide-react"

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
      // Pré-remplir le formulaire avec les données existantes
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

  let title = `Modifier ${table.name}`
  let description = "Modifiez les champs pour mettre à jour l'entrée."

  if (mode === "add") {
    title = `Ajouter à ${table.name}`
    description = "Remplissez les champs pour créer une nouvelle entrée."
  } else if (mode === "view") {
    title = `Détails de ${table.name}`
    description = "Informations complètes sur l'entrée."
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
                      ? `(Défaut: ${col.defaultValue})`
                      : ""}
                  </p>
                </div>
              )
            })}
          </div>

          <SheetFooter className="pt-4 border-t mt-auto">
            {mode === "view" ? (
              <Button type="button" onClick={() => setIsOpen(false)}>
                Fermer
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={isSaving} className="gap-2">
                  {isSaving ? (
                    "Sauvegarde..."
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {mode === "add" ? "Créer" : "Sauvegarder"}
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
