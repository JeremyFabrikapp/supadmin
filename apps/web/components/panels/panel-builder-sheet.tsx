"use client"

import { useState, useEffect } from "react"
import { Panel, VizType, VizConfig, SourceType } from "@supadmin/types"
import { PanelExecutor } from "@supadmin/lib/panels"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  BarChart3,
  LineChart,
  PieChart,
  Activity,
  Table as TableIcon,
  Play,
  AlertCircle,
} from "lucide-react"
import { useConnectionStore } from "@supadmin/lib/stores"
import { toast } from "sonner"
import { SourceSelector } from "./source-selector"
import { formatSQL } from "@supadmin/lib/utils"

interface PanelBuilderSheetProps {
  panel: Panel | null
  isOpen: boolean
  onClose: () => void
  onSave: (panel: Panel) => void
}

const VIZ_TYPES: { type: VizType; label: string; icon: any }[] = [
  { type: "bar", label: "Bar Chart", icon: BarChart3 },
  { type: "line", label: "Line Chart", icon: LineChart },
  { type: "area", label: "Area Chart", icon: Activity },
  { type: "pie", label: "Pie Chart", icon: PieChart },
  { type: "metric", label: "Metric", icon: Activity },
  { type: "table", label: "Table", icon: TableIcon },
]

export function PanelBuilderSheet({
  panel,
  isOpen,
  onClose,
  onSave,
}: PanelBuilderSheetProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [sourceType, setSourceType] = useState<SourceType>("view")
  const [sourceName, setSourceName] = useState("")
  const [query, setQuery] = useState("") // For tables only
  const [functionParameters, setFunctionParameters] = useState<
    Record<string, any>
  >({})
  const [vizType, setVizType] = useState<VizType>("table")
  const [config, setConfig] = useState<VizConfig>({
    showLegend: true,
    showGrid: true,
  })
  const [queryPreview, setQueryPreview] = useState<any[] | null>(null)
  const [availableColumns, setAvailableColumns] = useState<string[]>([])

  const { credentials } = useConnectionStore()

  const handlePreviewData = async (overrides?: {
    sourceType?: SourceType
    sourceName?: string
    query?: string
    functionParameters?: Record<string, any>
    vizType?: VizType
    config?: VizConfig
  }) => {
    const currentSourceType = overrides?.sourceType ?? sourceType
    const currentSourceName = overrides?.sourceName ?? sourceName
    const currentQuery = overrides?.query ?? query
    const currentFunctionParameters =
      overrides?.functionParameters ?? functionParameters
    const currentVizType = overrides?.vizType ?? vizType
    const currentConfig = overrides?.config ?? config

    if (!currentSourceName.trim()) return

    try {
      // Use the PanelExecutor to preview the data
      const previewPanel: Panel = {
        id: "preview",
        title: "Preview",
        sourceType: currentSourceType,
        sourceName: currentSourceName,
        query: currentSourceType === "table" ? currentQuery : undefined,
        functionParameters:
          currentSourceType === "function"
            ? currentFunctionParameters
            : undefined,
        type: "table",
        config: {},
        createdAt: Date.now(),
      }

      const result = await PanelExecutor.executePanel(
        previewPanel,
        credentials!
      )

      if (result.error) {
        toast.error("Preview failed", { description: result.error })
        setQueryPreview(null)
        setAvailableColumns([])
        return
      }

      // Extract column names and preview data
      if (result.data && result.data.length > 0) {
        setAvailableColumns(result.columns)
        setQueryPreview(result.data.slice(0, 5)) // Show first 5 rows

        // Auto-populate column mappings based on column names
        const updatedConfig = { ...currentConfig }
        const columns = result.columns

        // For charts, try to intelligently assign columns
        if (currentVizType !== "table" && currentVizType !== "metric") {
          // Try to find date-like columns for X-axis
          const dateColumn = columns.find(col =>
            /date|time|created|updated|day|month|year/i.test(col)
          )

          // Try to find numeric columns for Y-axis
          const numericColumn = columns.find(
            col =>
              /count|total|sum|amount|value|price|quantity/i.test(col) ||
              (result.data[0] &&
                result.data[0][col] !== null &&
                typeof result.data[0][col] === "number")
          )

          if (!currentConfig.xAxisKey && (dateColumn || columns[0])) {
            updatedConfig.xAxisKey = dateColumn || columns[0]
          }

          if (!currentConfig.yAxisKey && (numericColumn || columns[1])) {
            updatedConfig.yAxisKey = numericColumn || columns[1]
          }
        }

        // For metrics, auto-select first numeric column
        if (currentVizType === "metric" && !currentConfig.yAxisKey) {
          const numericColumn =
            columns.find(
              col =>
                result.data[0] &&
                result.data[0][col] !== null &&
                typeof result.data[0][col] === "number"
            ) || columns[0]
          updatedConfig.yAxisKey = numericColumn
        }

        // For pie charts, try to find name/category column
        if (currentVizType === "pie" && !currentConfig.nameKey) {
          const nameColumn =
            columns.find(col => /name|label|category|type|status/i.test(col)) ||
            columns[0]
          updatedConfig.nameKey = nameColumn
        }

        setConfig(updatedConfig)
      } else {
        setQueryPreview([])
        setAvailableColumns([])
      }
    } catch (error) {
      console.error("Preview error:", error)
      toast.error("Preview failed")
      setQueryPreview(null)
      setAvailableColumns([])
    }
  }

  // Initialize form when panel changes
  useEffect(() => {
    if (panel) {
      setTitle(panel.title)
      setDescription(panel.description || "")
      setSourceType(panel.sourceType || "table")
      setSourceName(panel.sourceName || "")
      setQuery(formatSQL(panel.query || ""))
      setFunctionParameters(panel.functionParameters || {})
      setVizType(panel.type)
      const initialConfig = panel.config || {
        showLegend: true,
        showGrid: true,
      }
      setConfig(initialConfig)

      // Automatically preview data when editing an existing panel
      handlePreviewData({
        sourceType: panel.sourceType || "table",
        sourceName: panel.sourceName || "",
        query: formatSQL(panel.query || ""),
        functionParameters: panel.functionParameters || {},
        vizType: panel.type,
        config: initialConfig,
      })
    } else {
      // Reset form for new panel
      setTitle("")
      setDescription("")
      setSourceType("view")
      setSourceName("")
      setQuery("")
      setFunctionParameters({})
      setVizType("table")
      setConfig({ showLegend: true, showGrid: true })
    }
  }, [panel])

  const handleSave = async () => {
    if (!title.trim() || !sourceName.trim()) {
      toast.error("Please fill in required fields")
      return
    }

    const panelId = panel?.id || crypto.randomUUID()

    const savedPanel: Panel = {
      id: panelId,
      title,
      description,
      createdAt: panel?.createdAt || Date.now(),

      // Source configuration
      sourceType,
      sourceName,

      // Only for tables
      query: sourceType === "table" ? query : undefined,

      // Only for functions
      functionParameters:
        sourceType === "function" ? functionParameters : undefined,

      // Visualization
      type: vizType,
      config,
    }

    onSave(savedPanel)
    onClose()
  }

  const handleConfigChange = (key: keyof VizConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }))
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{panel ? "Edit Panel" : "Create New Panel"}</SheetTitle>
          <SheetDescription>
            Configure your panel's visualization and data query
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 py-6">
          {/* General Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">General</h3>

            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Panel title"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Input
                id="description"
                placeholder="Brief description"
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Visualization Type Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Visualization Type</h3>

            <div className="grid grid-cols-3 gap-2">
              {VIZ_TYPES.map(({ type, label, icon: Icon }) => (
                <button
                  key={type}
                  onClick={() => setVizType(type)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-lg border transition-colors ${
                    vizType === type
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background hover:bg-muted border-border"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Configuration Section */}
          {vizType !== "metric" && vizType !== "table" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Chart Configuration</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="xAxisKey">X-Axis Column</Label>
                  {availableColumns.length > 0 ? (
                    <select
                      id="xAxisKey"
                      value={config.xAxisKey || ""}
                      onChange={e =>
                        handleConfigChange("xAxisKey", e.target.value)
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="">Select column...</option>
                      {availableColumns.map(col => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      id="xAxisKey"
                      placeholder="e.g., date, category"
                      value={config.xAxisKey || ""}
                      onChange={e =>
                        handleConfigChange("xAxisKey", e.target.value)
                      }
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="yAxisKey">Y-Axis Column</Label>
                  {availableColumns.length > 0 ? (
                    <select
                      id="yAxisKey"
                      value={config.yAxisKey || ""}
                      onChange={e =>
                        handleConfigChange("yAxisKey", e.target.value)
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="">Select column...</option>
                      {availableColumns.map(col => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      id="yAxisKey"
                      placeholder="e.g., count, value"
                      value={config.yAxisKey || ""}
                      onChange={e =>
                        handleConfigChange("yAxisKey", e.target.value)
                      }
                    />
                  )}
                </div>
              </div>

              {vizType === "pie" && (
                <div className="space-y-2">
                  <Label htmlFor="nameKey">Name Column (for labels)</Label>
                  {availableColumns.length > 0 ? (
                    <select
                      id="nameKey"
                      value={config.nameKey || ""}
                      onChange={e =>
                        handleConfigChange("nameKey", e.target.value)
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="">Select column...</option>
                      {availableColumns.map(col => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      id="nameKey"
                      placeholder="e.g., status, type"
                      value={config.nameKey || ""}
                      onChange={e =>
                        handleConfigChange("nameKey", e.target.value)
                      }
                    />
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="color">Chart Color</Label>
                <Input
                  id="color"
                  type="color"
                  value={config.color || "#3b82f6"}
                  onChange={e => handleConfigChange("color", e.target.value)}
                />
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={config.showLegend !== false}
                    onChange={e =>
                      handleConfigChange("showLegend", e.target.checked)
                    }
                    className="rounded"
                  />
                  Show Legend
                </label>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={config.showGrid !== false}
                    onChange={e =>
                      handleConfigChange("showGrid", e.target.checked)
                    }
                    className="rounded"
                  />
                  Show Grid
                </label>
              </div>
            </div>
          )}

          {vizType === "metric" && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Metric Configuration</h3>

              <div className="space-y-2">
                <Label htmlFor="yAxisKey">Value Column</Label>
                {availableColumns.length > 0 ? (
                  <select
                    id="yAxisKey"
                    value={config.yAxisKey || ""}
                    onChange={e =>
                      handleConfigChange("yAxisKey", e.target.value)
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Select column...</option>
                    {availableColumns.map(col => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id="yAxisKey"
                    placeholder="e.g., count, total"
                    value={config.yAxisKey || ""}
                    onChange={e =>
                      handleConfigChange("yAxisKey", e.target.value)
                    }
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="color">Metric Color</Label>
                <Input
                  id="color"
                  type="color"
                  value={config.color || "#3b82f6"}
                  onChange={e => handleConfigChange("color", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Data Source Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Data Source</h3>

            <SourceSelector
              sourceType={sourceType}
              sourceName={sourceName}
              onSourceTypeChange={type => {
                setSourceType(type)
                setSourceName("")
                setQuery("")
                setFunctionParameters({})
                setQueryPreview(null)
                setAvailableColumns([])
              }}
              onSourceSelect={name => {
                setSourceName(name)
                setQueryPreview(null)
                setAvailableColumns([])
              }}
            />

            {/* Table Query */}
            {sourceType === "table" && (
              <div className="space-y-2">
                <Label htmlFor="query">
                  Query (optional, defaults to SELECT *)
                </Label>
                <Textarea
                  id="query"
                  placeholder="e.g., id, name, created_at::date"
                  value={query}
                  onChange={e => {
                    setQuery(e.target.value)
                    setQueryPreview(null)
                    setAvailableColumns([])
                  }}
                  rows={3}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Specify columns to select. Leave empty to select all columns.
                </p>
              </div>
            )}

            {/* Preview Button */}
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handlePreviewData()}
                disabled={!sourceName.trim()}
              >
                <Play className="h-3 w-3 mr-1" />
                Preview Data
              </Button>
            </div>
            {queryPreview && queryPreview.length > 0 && (
              <div className="mt-2 p-3 bg-muted rounded-lg">
                <p className="text-xs font-medium mb-2">
                  Preview ({queryPreview.length} rows):
                </p>
                <div className="overflow-x-auto">
                  <table className="text-xs w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        {availableColumns.map(col => (
                          <th
                            key={col}
                            className="text-left px-3 py-2 font-medium bg-muted/50"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {queryPreview.map((row, i) => (
                        <tr
                          key={i}
                          className="border-b last:border-0 hover:bg-muted/30"
                        >
                          {availableColumns.map(col => {
                            const value = row[col]
                            // Format value properly based on type
                            let displayValue: string

                            if (value === null || value === undefined) {
                              displayValue = ""
                            } else if (typeof value === "object") {
                              // Handle objects (arrays, dates, JSON)
                              if (Array.isArray(value)) {
                                displayValue = `[${value.length} items]`
                              } else if (value instanceof Date) {
                                displayValue = value.toISOString()
                              } else {
                                displayValue = JSON.stringify(value)
                              }
                            } else if (typeof value === "boolean") {
                              displayValue = value ? "true" : "false"
                            } else {
                              displayValue = String(value)
                            }

                            return (
                              <td
                                key={col}
                                className="px-3 py-2 max-w-[200px] truncate"
                                title={displayValue}
                              >
                                {displayValue}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {availableColumns.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                <AlertCircle className="h-3 w-3 inline mr-1" />
                Column mappings have been auto-populated. Review and adjust if
                needed.
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!title.trim() || !sourceName.trim()}
            >
              {panel ? "Save Changes" : "Create Panel"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
