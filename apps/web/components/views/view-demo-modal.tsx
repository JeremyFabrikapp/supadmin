"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useCreateBatchViews } from "@supadmin/hooks/data-sources"
import { DEMO_VIEWS } from "@supadmin/lib"
import { toast } from "sonner"
import { Eye, Loader2 } from "lucide-react"
import { formatSQL } from "@supadmin/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface ViewDemoModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function ViewDemoModal({
  isOpen,
  onClose,
  onSuccess,
}: ViewDemoModalProps) {
  const [selectedViews, setSelectedViews] = useState<string[]>([])
  const { mutate: createViews, isPending } = useCreateBatchViews()

  const handleToggleView = (viewName: string) => {
    setSelectedViews(prev =>
      prev.includes(viewName)
        ? prev.filter(name => name !== viewName)
        : [...prev, viewName]
    )
  }

  const handleSelectAll = () => {
    if (selectedViews.length === DEMO_VIEWS.length) {
      setSelectedViews([])
    } else {
      setSelectedViews(DEMO_VIEWS.map(v => v.viewName))
    }
  }

  const handleLoadViews = () => {
    const viewsToCreate = DEMO_VIEWS.filter(v =>
      selectedViews.includes(v.viewName)
    )

    if (viewsToCreate.length === 0) {
      toast.error("Aucune vue sélectionnée")
      return
    }

    createViews(viewsToCreate, {
      onSuccess: data => {
        if (data.created.length > 0) {
          toast.success(`${data.created.length} vue(s) créée(s) avec succès`, {
            description:
              data.failed.length > 0
                ? `${data.failed.length} vue(s) ont échoué`
                : undefined,
          })
        } else {
          toast.error("Aucune vue n'a pu être créée")
        }

        if (data.errors.length > 0) {
          data.errors.forEach(err => {
            console.error(`Erreur pour ${err.view}:`, err.error)
          })
        }

        onSuccess()
      },
      onError: error => {
        toast.error("Erreur lors de la création des vues", {
          description: error.message,
        })
      },
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Charger des vues de démonstration</DialogTitle>
          <DialogDescription>
            Sélectionnez les vues SQL que vous souhaitez créer. Ces vues
            simplifient l'accès aux données complexes et fonctionnent
            parfaitement avec l'API REST de Supabase.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between py-2">
          <Button variant="outline" size="sm" onClick={handleSelectAll}>
            {selectedViews.length === DEMO_VIEWS.length
              ? "Tout désélectionner"
              : "Tout sélectionner"}
          </Button>
          <span className="text-sm text-muted-foreground">
            {selectedViews.length} / {DEMO_VIEWS.length} sélectionnée(s)
          </span>
        </div>

        <ScrollArea className="h-[400px] pr-4">
          <Accordion type="single" collapsible className="space-y-2">
            {DEMO_VIEWS.map(view => (
              <AccordionItem
                key={view.viewName}
                value={view.viewName}
                className="border rounded-lg"
              >
                <div className="flex items-start gap-3 p-4">
                  <Checkbox
                    checked={selectedViews.includes(view.viewName)}
                    onCheckedChange={() => handleToggleView(view.viewName)}
                    className="mt-1"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-muted-foreground" />
                      <code className="text-sm font-mono font-semibold">
                        {view.viewName}
                      </code>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {view.description}
                    </p>
                    <AccordionTrigger className="hover:no-underline pt-2">
                      <span className="text-xs text-blue-600 hover:text-blue-700">
                        Voir le SQL
                      </span>
                    </AccordionTrigger>
                  </div>
                </div>
                <AccordionContent className="px-4 pb-4">
                  <pre className="text-xs bg-muted p-3 rounded overflow-x-auto">
                    <code>{formatSQL(view.query)}</code>
                  </pre>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </ScrollArea>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Annuler
          </Button>
          <Button
            onClick={handleLoadViews}
            disabled={isPending || selectedViews.length === 0}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Création en cours...
              </>
            ) : (
              <>
                <Eye className="mr-2 h-4 w-4" />
                Créer {selectedViews.length} vue(s)
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
