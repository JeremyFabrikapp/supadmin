"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Panel, VizType, View } from "@supadmin/types"
import { DEMO_PANELS_V2, getMissingViews } from "@supadmin/lib"
import {
  BarChart,
  LineChart,
  PieChart,
  Table,
  Activity,
  Download,
  CheckCircle,
  AlertTriangle,
  Eye,
  Loader2,
} from "lucide-react"
import { useListViews } from "@supadmin/hooks/data-sources"
import Link from "next/link"

interface SuggestedPanelsModalV2Props {
  isOpen: boolean
  onClose: () => void
  onInstall: (panel: Panel) => Promise<void>
  installedPanelIds: string[]
}

export function SuggestedPanelsModalV2({
  isOpen,
  onClose,
  onInstall,
  installedPanelIds,
}: SuggestedPanelsModalV2Props) {
  const [installingId, setInstallingId] = useState<string | null>(null)
  const [missingViews, setMissingViews] = useState<string[]>([])

  const { data: viewsData } = useListViews()

  useEffect(() => {
    if (viewsData?.views) {
      const existingViewNames = viewsData.views.map((v: View) => v.name)
      setMissingViews(getMissingViews(existingViewNames))
    }
  }, [viewsData])

  const handleInstall = async (panel: Panel) => {
    // Check if panel's view exists
    if (
      panel.sourceType === "view" &&
      missingViews.includes(panel.sourceName)
    ) {
      return // Don't install if view is missing
    }

    setInstallingId(panel.id)
    try {
      await onInstall(panel)
    } finally {
      setInstallingId(null)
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
      case "area":
        return <LineChart className="h-5 w-5" />
      default:
        return <BarChart className="h-5 w-5" />
    }
  }

  const hasMissingViews = missingViews.length > 0

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Suggested Panels</DialogTitle>
          <DialogDescription>
            Choose from a collection of pre-configured panels to add to your
            dashboard.
          </DialogDescription>
        </DialogHeader>

        {hasMissingViews && (
          <Alert className="border-amber-200 bg-amber-50">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-sm">
              <p className="font-medium text-amber-900 mb-1">
                Some panels require views that haven't been created yet
              </p>
              <p className="text-amber-700">
                Please{" "}
                <Link
                  href="/dashboard/settings/data-sources"
                  className="underline font-medium"
                  onClick={onClose}
                >
                  load demo views
                </Link>{" "}
                first to use all suggested panels.
              </p>
            </AlertDescription>
          </Alert>
        )}

        <ScrollArea className="flex-1 pr-4 -mr-4">
          <div className="grid grid-cols-1 gap-4 py-4">
            {DEMO_PANELS_V2.map((panel: Panel) => {
              const isInstalled = installedPanelIds.includes(panel.id)
              const isInstalling = installingId === panel.id
              const viewMissing =
                panel.sourceType === "view" &&
                missingViews.includes(panel.sourceName)

              return (
                <div
                  key={panel.id}
                  className={`flex items-start gap-4 rounded-lg border p-4 transition-colors ${
                    viewMissing
                      ? "opacity-60 bg-muted/50"
                      : "hover:bg-accent/50"
                  }`}
                >
                  <div className="p-2 rounded-md bg-muted text-muted-foreground">
                    {getIconForType(panel.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{panel.title}</h3>
                      {panel.sourceType === "view" && (
                        <Badge
                          variant="secondary"
                          className="text-xs h-5 px-1.5 gap-1"
                        >
                          <Eye className="h-3 w-3" />
                          {panel.sourceName}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {panel.description}
                    </p>
                    {viewMissing && (
                      <p className="text-xs text-amber-600 mt-2 flex items-center gap-1.5">
                        <AlertTriangle className="h-3 w-3" />
                        Requires view: {panel.sourceName}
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
                        disabled={isInstalling || viewMissing}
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
      </DialogContent>
    </Dialog>
  )
}
