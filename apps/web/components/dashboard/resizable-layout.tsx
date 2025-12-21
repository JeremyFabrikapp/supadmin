"use client"

import { PanelGroup, Panel, PanelResizeHandle } from "react-resizable-panels"
import { Panel as PanelType } from "@supadmin/types"
import { PanelCard } from "@/components/panels/panel-card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@supadmin/lib/utils"
import React from "react"

export interface Column {
  id: string
  panelIds: string[]
}

export interface DashboardLayout {
  columns: Column[]
}

interface ResizableLayoutProps {
  panels: PanelType[]
  layout: DashboardLayout
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function ResizableLayout({
  panels,
  layout,
  onEdit,
  onDelete,
}: ResizableLayoutProps) {
  // Helper to find panel by ID
  const getPanel = (id: string) => panels.find(p => p.id === id)

  return (
    <div className="h-[calc(100vh-200px)] border rounded-lg overflow-hidden bg-background">
      <PanelGroup direction="horizontal" autoSaveId="dashboard-layout-cols">
        {layout.columns.map((column, index) => (
          <React.Fragment key={column.id}>
            <Panel order={index} minSize={20}>
              <ScrollArea className="h-full">
                <div className="h-full p-2">
                  {column.panelIds.length > 0 ? (
                    <PanelGroup
                      direction="vertical"
                      autoSaveId={`col-${column.id}-layout`}
                    >
                      {column.panelIds.map((panelId, pIndex) => {
                        const panel = getPanel(panelId)
                        if (!panel) return null

                        return (
                          <React.Fragment key={panel.id}>
                            <Panel order={pIndex} minSize={20}>
                              <div className="h-full pb-2 last:pb-0">
                                <PanelCard
                                  panel={panel}
                                  onEdit={onEdit}
                                  onDelete={onDelete}
                                />
                              </div>
                            </Panel>
                            {pIndex < column.panelIds.length - 1 && (
                              <PanelResizeHandle
                                className={cn(
                                  "h-1.5 w-full bg-border hover:bg-primary transition-colors mb-2 cursor-row-resize rounded-full",
                                  "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                )}
                              />
                            )}
                          </React.Fragment>
                        )
                      })}
                    </PanelGroup>
                  ) : (
                    <div className="flex items-center justify-center h-32 border-2 border-dashed rounded-lg text-muted-foreground text-sm m-2">
                      Empty Column
                    </div>
                  )}
                </div>
              </ScrollArea>
            </Panel>
            {index < layout.columns.length - 1 && (
              <PanelResizeHandle
                className={cn(
                  "w-1.5 bg-border hover:bg-primary transition-colors",
                  "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                )}
              />
            )}
          </React.Fragment>
        ))}
      </PanelGroup>
    </div>
  )
}
