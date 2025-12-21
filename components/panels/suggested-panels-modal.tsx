"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Panel, VizType } from "@/types/panel"
import {
  DEMO_PANELS_CLEAN,
  DEMO_PANELS_WITH_VIEWS,
} from "@/lib/demo-panels-with-views"
import { useCreateView } from "@/hooks/use-views"
import { toast } from "sonner"
import {
  BarChart,
  LineChart,
  PieChart,
  Table,
  Activity,
  Download,
  CheckCircle,
  Eye,
  AlertCircle,
  Loader2,
  Database,
} from "lucide-react"

interface SuggestedPanelsModalProps {
  isOpen: boolean
  onClose: () => void
  onInstall: (panel: Panel) => Promise<void>
  installedPanelIds: string[]
}

export function SuggestedPanelsModal({
  isOpen,
  onClose,
  onInstall,
  installedPanelIds,
}: SuggestedPanelsModalProps) {
  const [installingId, setInstallingId] = useState<string | null>(null)
  const [conflictDialog, setConflictDialog] = useState<{
    isOpen: boolean
    panel: Panel | null
    viewName: string
  }>({ isOpen: false, panel: null, viewName: "" })
  const { mutate: createView } = useCreateView()
  const queryClient = useQueryClient()

  const handleInstall = async (panel: Panel, forceReplace = false) => {
    setInstallingId(panel.id)
    try {
      // Find the original panel with view definition
      const originalPanel = DEMO_PANELS_WITH_VIEWS.find(p => p.id === panel.id)

      // If panel needs a view, create it first
      if (originalPanel?.viewDefinition) {
        toast.info(`Creating view: ${originalPanel.viewDefinition.viewName}`)

        await new Promise<void>((resolve, reject) => {
          createView(
            {
              viewName: originalPanel.viewDefinition.viewName,
              query: originalPanel.viewDefinition.query,
              description:
                originalPanel.viewDefinition.description ||
                `View for panel: ${panel.title}`,
              force: forceReplace,
            },
            {
              onSuccess: async () => {
                toast.success(
                  `View ${originalPanel.viewDefinition.viewName} ${forceReplace ? "replaced" : "created"} successfully`
                )

                // Wait a moment and invalidate views cache to ensure fresh data
                await new Promise(resolve => setTimeout(resolve, 1500))
                await queryClient.invalidateQueries({ queryKey: ["views"] })

                resolve()
              },
              onError: error => {
                console.error("Failed to create view:", error)

                // Check if error is about view already existing
                const errorMessage = error?.message || String(error)
                if (errorMessage.includes("already exists")) {
                  // Show conflict dialog only if not forcing
                  if (!forceReplace) {
                    setConflictDialog({
                      isOpen: true,
                      panel,
                      viewName: originalPanel.viewDefinition.viewName,
                    })
                    setInstallingId(null)
                    return
                  }
                }

                toast.error(`Failed to create view: ${errorMessage}`)
                reject(error)
              },
            }
          )
        })
      }

      // Install the panel
      const { viewDefinition, ...cleanPanel } = (originalPanel ||
        panel) as Panel & {
        viewDefinition?: any
      }
      await onInstall(cleanPanel)
    } catch (error) {
      console.error("Failed to install panel:", error)
    } finally {
      setInstallingId(null)
    }
  }

  const handleConflictResolution = async (action: "use" | "overwrite") => {
    const { panel, viewName } = conflictDialog
    setConflictDialog({ isOpen: false, panel: null, viewName: "" })

    if (!panel) return

    if (action === "use") {
      // Just install the panel using the existing view
      setInstallingId(panel.id)
      try {
        const originalPanel = DEMO_PANELS_WITH_VIEWS.find(
          p => p.id === panel.id
        )
        const { viewDefinition, ...cleanPanel } = (originalPanel ||
          panel) as Panel & {
          viewDefinition?: any
        }
        await onInstall(cleanPanel)
        toast.success(`Panel installed using existing view: ${viewName}`)
      } catch (error) {
        console.error("Failed to install panel:", error)
        toast.error("Failed to install panel")
      } finally {
        setInstallingId(null)
      }
    } else if (action === "overwrite") {
      // Reinstall with force overwrite
      await handleInstall(panel, true)
    }
  }

  const getIconForType = (type: VizType) => {
    switch (type) {
      case "bar":
        return <BarChart className="h-5 w-5" />
      case "line":
        return <LineChart className="h-5 w-5" />
      case "pie":
        return <PieChart className="h-5 w-5" />
      case "table":
        return <Table className="h-5 w-5" />
      case "metric":
        return <Activity className="h-5 w-5" />
      default:
        return <Database className="h-5 w-5" />
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Suggested Panels</DialogTitle>
          <DialogDescription>
            Choose from a collection of pre-configured panels to add to your
            dashboard.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="grid grid-cols-1 gap-4 p-1">
              {DEMO_PANELS_CLEAN.map(panel => {
                const isInstalled = installedPanelIds.includes(panel.id)
                const isInstalling = installingId === panel.id
                const isView = panel.sourceType === "view"

                return (
                  <div
                    key={panel.id}
                    className="flex items-start gap-4 rounded-lg border p-4 hover:bg-accent/50 transition-colors"
                  >
                    <div className="p-2 rounded-md bg-muted text-muted-foreground">
                      {getIconForType(panel.type)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{panel.title}</h3>
                        {isView && (
                          <Badge
                            variant="secondary"
                            className="text-xs h-5 px-1.5 gap-1"
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {panel.description}
                      </p>
                      {isView && (
                        <p className="text-xs text-blue-600 mt-2 flex items-center gap-1.5">
                          <AlertCircle className="h-3 w-3" />
                          Will create view: {panel.sourceName}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center">
                      {isInstalled ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled
                          className="gap-2"
                        >
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          Installed
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleInstall(panel)}
                          disabled={isInstalling}
                          className="gap-2 min-w-[100px]"
                        >
                          {isInstalling ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Installing...
                            </>
                          ) : (
                            <>
                              <Download className="h-4 w-4" />
                              Install
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>

      {/* Conflict Resolution Dialog */}
      <AlertDialog
        open={conflictDialog.isOpen}
        onOpenChange={open => {
          if (!open) {
            setConflictDialog({ isOpen: false, panel: null, viewName: "" })
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>View Already Exists</AlertDialogTitle>
            <AlertDialogDescription>
              A view named "{conflictDialog.viewName}" already exists in your
              database. Would you like to use the existing view or overwrite it?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="outline"
              onClick={() => handleConflictResolution("use")}
            >
              Use Existing
            </Button>
            <AlertDialogAction
              onClick={() => handleConflictResolution("overwrite")}
            >
              Overwrite
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  )
}
