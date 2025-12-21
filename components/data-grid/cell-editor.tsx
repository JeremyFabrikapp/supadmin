import React, { useState, useEffect, useRef } from "react"
import { Input } from "../ui/input"
import { ColumnDefinition } from "../../types/schema.types"
import {
  validateColumnValue,
  parseValueForApi,
} from "../../lib/validation/data-validators"
import { Check, X, Maximize2 } from "lucide-react"
import { toast } from "sonner"
import { MarkdownEditorDialog } from "./markdown-editor-dialog"

interface CellEditorProps {
  value: any
  column: ColumnDefinition
  rowId: string | number
  onSave: (newValue: any) => Promise<void>
  onCancel: () => void
}

export function CellEditor({
  value,
  column,
  rowId,
  onSave,
  onCancel,
}: CellEditorProps) {
  // Initialiser avec la valeur brute ou une chaîne vide si null
  const [internalValue, setInternalValue] = useState<string>(
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value, null, 2)
        : String(value)
  )
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isMarkdownEditorOpen, setIsMarkdownEditorOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current && !isMarkdownEditorOpen) {
      inputRef.current.focus()
    }
  }, [isMarkdownEditorOpen])

  const handleKeyDown = async (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault() // Empêcher le saut de ligne
      await handleSave()
    } else if (e.key === "Escape") {
      onCancel()
    }
  }

  const handleSave = async () => {
    // 1. Validation
    const validationError = validateColumnValue(internalValue, column)
    if (validationError) {
      setError(validationError)
      toast.error(validationError)
      return
    }

    // 2. Parsing
    const parsedValue = parseValueForApi(internalValue, column.type)

    // 3. Save
    try {
      setIsSaving(true)
      await onSave(parsedValue)
    } catch (err) {
      console.error("Save error:", err)
      // L'erreur est déjà affichée par le hook parent
    } finally {
      setIsSaving(false)
    }
  }

  // Render different inputs based on type
  const renderInput = () => {
    const type = column.type.toLowerCase()

    if (["boolean", "bool"].includes(type)) {
      return (
        <select
          className="w-full p-1 border rounded text-sm bg-background"
          value={internalValue}
          onChange={e => {
            setInternalValue(e.target.value)
            setError(null)
          }}
          onKeyDown={handleKeyDown}
          ref={inputRef as any}
          disabled={isSaving}
        >
          <option value="">NULL</option>
          <option value="true">true</option>
          <option value="false">false</option>
        </select>
      )
    }

    return (
      <div className="flex gap-1 w-full">
        <Input
          ref={inputRef}
          value={internalValue}
          onChange={e => {
            setInternalValue(e.target.value)
            setError(null)
          }}
          onKeyDown={handleKeyDown}
          disabled={isSaving}
          className={`h-8 text-sm ${error ? "border-red-500" : ""}`}
          placeholder={column.isNullable ? "NULL" : ""}
        />
        {/* Show expand button for text-like columns */}
        {["text", "varchar", "json", "jsonb", "string"].includes(type) && (
          <button
            className="p-1 hover:bg-muted rounded text-muted-foreground"
            onClick={() => setIsMarkdownEditorOpen(true)}
            title="Ouvrir l'éditeur"
            tabIndex={-1}
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        )}
        <MarkdownEditorDialog
          isOpen={isMarkdownEditorOpen}
          onClose={() => {
            setIsMarkdownEditorOpen(false)
            // Refocus input after closing
            setTimeout(() => inputRef.current?.focus(), 0)
          }}
          value={internalValue}
          onSave={newValue => {
            setInternalValue(newValue)
            // Optionally auto-save?
          }}
          title={`Éditer ${column.name}`}
        />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1 min-w-[150px] relative">
      {renderInput()}
      <div
        className="absolute right-0 -bottom-8 bg-popover border rounded shadow-lg flex p-1 z-50"
        style={{ display: error ? "none" : "flex" }}
      >
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="p-1 hover:bg-muted rounded text-green-600"
          title="Sauvegarder (Entrée)"
        >
          <Check className="w-4 h-4" />
        </button>
        <button
          onClick={onCancel}
          disabled={isSaving}
          className="p-1 hover:bg-muted rounded text-red-600"
          title="Annuler (Echap)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
