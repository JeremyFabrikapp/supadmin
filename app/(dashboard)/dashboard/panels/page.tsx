"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Database,
  Sparkles,
  AlertCircle,
  Bot,
  Download,
  Upload,
  MoreHorizontal,
  Plus,
} from "lucide-react"
import { Panel, VizType, VizConfig } from "@/types/panel"
import { formatSQL } from "@/lib/utils"
import { PanelCard } from "@/components/panels/panel-card"
import { PanelBuilderSheet } from "@/components/panels/panel-builder-sheet"
import { SuggestedPanelsModal } from "@/components/panels/suggested-panels-modal"
import { PanelAssistant } from "@/components/panels/panel-assistant"
import { toast } from "sonner"
import { useListViews } from "@/hooks/use-views"
import { useProjectData } from "@/lib/contexts/project-context"
import { GridDashboard } from "@/components/dashboard/grid-dashboard"
import type { Layout } from "react-grid-layout"

export default function PanelsPage() {
  const [chatInput, setChatInput] = useState("")
  const [editingPanel, setEditingPanel] = useState<Panel | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [showSuggestedModal, setShowSuggestedModal] = useState(false)
  const [showAssistant, setShowAssistant] = useState(false)
  const [initialAssistantMessage, setInitialAssistantMessage] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load available views for suggestions
  const { data: viewsData } = useListViews()
  const views = viewsData?.views || []

  // Use project-aware panel storage with SQL formatting on load
  const {
    data: panels,
    setData: setPanels,
    isReady: isPanelsReady,
  } = useProjectData<Panel[]>("panels", [], {
    deserialize: (value: string) => {
      const parsedPanels = JSON.parse(value) as Panel[]
      return parsedPanels.map(p => ({
        ...p,
        query: p.query ? formatSQL(p.query) : p.query,
      }))
    },
  })

  // Grid layout storage
  const {
    data: gridLayout,
    setData: setGridLayout,
    isReady: isLayoutReady,
  } = useProjectData<Layout[]>("grid-layout", [])

  const handleLayoutChange = (newLayout: Layout[]) => {
    setGridLayout(newLayout)
  }

  const handleGenerate = () => {
    if (!chatInput.trim()) return

    setInitialAssistantMessage(chatInput)
    setShowAssistant(true)
    setChatInput("")
  }

  const handleEditPanel = (id: string) => {
    const panel = panels.find(p => p.id === id)
    if (panel) {
      setEditingPanel(panel)
      setIsSheetOpen(true)
    }
  }

  const handleCreatePanel = () => {
    setEditingPanel(null)
    setIsSheetOpen(true)
  }

  const handleSavePanel = (panel: Panel) => {
    console.log("[Panels] handleSavePanel called", {
      isEdit: !!editingPanel,
      panel,
      currentPanelsCount: panels.length,
      isPanelsReady,
    })

    if (editingPanel) {
      // Update existing panel
      setPanels(panels.map(p => (p.id === panel.id ? panel : p)))
    } else {
      // Add new panel
      setPanels([...panels, panel])
    }
  }

  const handleCloseSheet = () => {
    setIsSheetOpen(false)
    setEditingPanel(null)
  }

  const handleDeletePanel = async (id: string) => {
    // Remove the panel from state
    const updatedPanels = panels.filter(panel => panel.id !== id)
    setPanels(updatedPanels)

    toast.success("Panel deleted")
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleGenerate()
    }
  }

  /**
   * Install a suggested panel
   */
  const handleInstallPanel = async (panel: Panel) => {
    console.log("[Panels] handleInstallPanel called", {
      panel,
      currentPanelsCount: panels.length,
      isPanelsReady,
    })

    setPanels([...panels, panel])
    toast.success("Panel installed successfully")
  }

  /**
   * Create panel from AI assistant
   */
  const handleCreatePanelFromAI = (panel: Panel) => {
    setPanels([...panels, panel])
    // Don't close the assistant, let user continue chatting
    toast.success("Panel added! You can continue creating more panels.")
  }

  /**
   * Export panels to JSON file
   */
  const handleExportPanels = () => {
    if (panels.length === 0) {
      toast.error("No panels to export")
      return
    }

    const exportData = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      panels: panels,
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `panels-export-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast.success(`Exported ${panels.length} panel(s)`)
  }

  /**
   * Import panels from JSON file
   */
  const handleImportPanels = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = e => {
      try {
        const content = e.target?.result as string
        const data = JSON.parse(content)

        // Validate structure
        if (!data.panels || !Array.isArray(data.panels)) {
          toast.error("Invalid file format: missing panels array")
          return
        }

        // Validate each panel has required fields
        const validPanels: Panel[] = []
        for (const panel of data.panels) {
          if (!panel.id || !panel.title || !panel.type || !panel.sourceType) {
            console.warn("Skipping invalid panel:", panel)
            continue
          }
          // Generate new IDs to avoid conflicts
          validPanels.push({
            ...panel,
            id: crypto.randomUUID(),
            createdAt: Date.now(),
          })
        }

        if (validPanels.length === 0) {
          toast.error("No valid panels found in file")
          return
        }

        setPanels([...panels, ...validPanels])
        toast.success(`Imported ${validPanels.length} panel(s)`)
      } catch (err) {
        console.error("Import error:", err)
        toast.error("Failed to parse file. Ensure it's valid JSON.")
      }
    }
    reader.readAsText(file)

    // Reset input so same file can be imported again
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Explainer Section */}
      <div className="rounded-lg border bg-card p-6">
        <h1 className="text-2xl font-bold mb-2">Custom Panels</h1>
        <p className="text-muted-foreground">
          Create panels by describing what you want to see from your database.
          Each panel will execute a custom query and display the results.
        </p>
      </div>

      {/* Chat Interface */}
      <Card>
        <CardHeader>
          <CardTitle>Generate New Panel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Describe what you want to see... (e.g., 'Show me total users count')"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button onClick={handleGenerate} disabled={!chatInput.trim()}>
              Generate
            </Button>
            <div className="flex items-center gap-2 border-l pl-2 ml-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-56 p-1" align="end">
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="ghost"
                      className="justify-start gap-2 h-9 font-normal"
                      onClick={handleCreatePanel}
                    >
                      <Plus className="h-4 w-4" />
                      Manual Panel
                    </Button>
                    <div className="my-1 border-t bg-muted" />
                    <Button
                      variant="ghost"
                      className="justify-start gap-2 h-9 font-normal"
                      onClick={() => setShowSuggestedModal(true)}
                    >
                      <Sparkles className="h-4 w-4" />
                      Load Demos
                    </Button>
                    <Button
                      variant="ghost"
                      className="justify-start gap-2 h-9 font-normal"
                      onClick={() => setShowAssistant(true)}
                    >
                      <Bot className="h-4 w-4" />
                      AI Assistant
                    </Button>
                    <div className="my-1 border-t bg-muted" />
                    <Button
                      variant="ghost"
                      className="justify-start gap-2 h-9 font-normal"
                      onClick={handleExportPanels}
                      disabled={panels.length === 0}
                    >
                      <Download className="h-4 w-4" />
                      Export Panels
                    </Button>
                    <Button
                      variant="ghost"
                      className="justify-start gap-2 h-9 font-normal"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4" />
                      Import Panels
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportPanels}
              className="hidden"
            />
          </div>
        </CardContent>
      </Card>

      {/* Panel Grid */}
      {panels.length > 0 && (
        <GridDashboard
          panels={panels}
          layout={gridLayout}
          onLayoutChange={handleLayoutChange}
          onEdit={handleEditPanel}
          onDelete={handleDeletePanel}
        />
      )}

      {/* Panel Builder Sheet */}
      <PanelBuilderSheet
        panel={editingPanel}
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        onSave={handleSavePanel}
      />

      {/* Suggested Panels Modal */}
      <SuggestedPanelsModal
        isOpen={showSuggestedModal}
        onClose={() => setShowSuggestedModal(false)}
        onInstall={handleInstallPanel}
        installedPanelIds={panels.map(p => p.id)}
      />

      {/* AI Panel Assistant */}
      <PanelAssistant
        isOpen={showAssistant}
        onOpen={() => setShowAssistant(true)}
        onClose={() => {
          setShowAssistant(false)
          setInitialAssistantMessage("")
        }}
        onCreatePanel={handleCreatePanelFromAI}
        initialMessage={initialAssistantMessage}
      />

      {/* Empty State */}
      {panels.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Database className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No panels yet</h3>
          <p className="text-muted-foreground max-w-md">
            Use the input above to describe what you want to see from your
            database, and we'll generate a custom panel for you.
          </p>
        </div>
      )}
    </div>
  )
}
