import React, { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog" // Need to check if Dialog component exists in ui folder
import { Button } from "../ui/button"
import { Textarea } from "../ui/textarea" // Need to check if Textarea exists
import { Maximize2, Minimize2 } from "lucide-react"

interface MarkdownEditorDialogProps {
  isOpen: boolean
  onClose: () => void
  value: string
  onSave: (newValue: string) => void
  title?: string
}

export function MarkdownEditorDialog({
  isOpen,
  onClose,
  value,
  onSave,
  title = "Éditeur Markdown",
}: MarkdownEditorDialogProps) {
  const [internalValue, setInternalValue] = useState(value)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    setInternalValue(value)
  }, [value, isOpen])

  const handleSave = () => {
    onSave(internalValue)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent
        className={`flex flex-col ${isFullscreen ? "w-[95vw] h-[95vh] max-w-none" : "sm:max-w-[800px] h-[600px]"}`}
      >
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <DialogTitle>{title}</DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? "Réduire" : "Plein écran"}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
        </DialogHeader>

        <div className="flex-1 min-h-0 py-4">
          <textarea
            className="w-full h-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 font-mono"
            value={internalValue}
            onChange={e => setInternalValue(e.target.value)}
            placeholder="Écrivez votre contenu markdown ici..."
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button onClick={handleSave}>Sauvegarder</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
