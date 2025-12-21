"use client"

import { useMemo } from "react"
import { Panel } from "@supadmin/types"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Trash2,
  Edit,
  Database,
  AlertCircle,
  Loader2,
  GripVertical,
} from "lucide-react"
import { cn } from "@supadmin/lib/utils"
import { ChartViz } from "./viz/chart-viz"
import { MetricViz } from "./viz/metric-viz"
import { TableViz } from "./viz/table-viz"
import { usePanelData } from "@supadmin/hooks/panels"

interface PanelCardProps {
  panel: Panel
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  isDraggable?: boolean
}

export function PanelCard({
  panel,
  onEdit,
  onDelete,
  isDraggable,
}: PanelCardProps) {
  // Fetch real data using the panel configuration
  const { data: queryResult, isLoading, error } = usePanelData(panel)

  // Memoize data to prevent infinite re-renders
  const data = useMemo(() => queryResult?.data || [], [queryResult?.data])

  const renderContent = () => {
    // Loading state
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-full min-h-[200px] text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )
    }

    // Error state
    if (error || queryResult?.error) {
      return (
        <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-destructive gap-2">
          <AlertCircle className="h-8 w-8" />
          <p className="text-sm text-center max-w-md">
            {queryResult?.error ||
              (error as Error)?.message ||
              "Erreur lors de la récupération des données"}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(panel.id)}
            className="mt-2"
          >
            Modifier la requête
          </Button>
        </div>
      )
    }

    // No data state
    if (!data || data.length === 0) {
      return (
        <div className="flex items-center justify-center h-full min-h-[200px] text-muted-foreground">
          Aucune donnée disponible
        </div>
      )
    }

    // Render visualization
    return renderVisualization()
  }

  const renderVisualization = () => {
    switch (panel.type) {
      case "metric":
        return <MetricViz data={data} config={panel.config} />

      case "bar":
      case "line":
      case "area":
      case "pie":
        return <ChartViz data={data} type={panel.type} config={panel.config} />

      case "table":
        return <TableViz data={data} config={panel.config} />

      default:
        return (
          <div className="flex items-center justify-center h-full min-h-[200px] text-muted-foreground">
            Unsupported visualization type
          </div>
        )
    }
  }

  return (
    <Card
      className={cn(
        "relative h-full flex flex-col",
        isDraggable && "overflow-hidden"
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-1">
            {isDraggable && (
              <div className="panel-drag-handle cursor-grab active:cursor-grabbing p-1 -ml-1 hover:bg-muted rounded">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
            <Database className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base truncate">{panel.title}</CardTitle>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onEdit(panel.id)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onDelete(panel.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {panel.description && (
          <p className="text-xs text-muted-foreground">{panel.description}</p>
        )}
        <p className="text-xs text-muted-foreground">
          Created {new Date(panel.createdAt).toLocaleDateString()}
        </p>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        {renderContent()}
      </CardContent>
    </Card>
  )
}
