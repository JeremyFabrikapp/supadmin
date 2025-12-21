"use client"

import { useMemo, useCallback, useState, useEffect, useRef } from "react"
import GridLayout, { Layout } from "react-grid-layout"
import { Panel as PanelType } from "@supadmin/types"
import { PanelCard } from "@/components/panels/panel-card"

export interface GridDashboardProps {
  panels: PanelType[]
  layout: Layout[]
  onLayoutChange: (layout: Layout[]) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

const COLS = 12
const ROW_HEIGHT = 80

export function GridDashboard({
  panels,
  layout,
  onLayoutChange,
  onEdit,
  onDelete,
}: GridDashboardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(1200)

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth - 24)
      }
    }
    updateWidth()
    window.addEventListener("resize", updateWidth)
    return () => window.removeEventListener("resize", updateWidth)
  }, [])

  const currentLayout = useMemo(() => {
    const existingIds = new Set(layout.map(l => l.i))
    const existingItems = layout
      .filter(l => panels.some(p => p.id === l.i))
      .map(l => ({
        ...l,
        minW: 3,
        minH: 3,
        w: Math.max(l.w, 3),
        h: Math.max(l.h, 3),
      }))
    const newItems: Layout[] = panels
      .filter(p => !existingIds.has(p.id))
      .map((p, idx) => ({
        i: p.id,
        x: (idx * 4) % COLS,
        y: Math.floor(idx / 3) * 4,
        w: 4,
        h: 4,
        minW: 3,
        minH: 3,
      }))
    return [...existingItems, ...newItems]
  }, [panels, layout])

  const handleLayoutChange = useCallback(
    (newLayout: Layout[]) => {
      onLayoutChange(newLayout)
    },
    [onLayoutChange]
  )

  if (panels.length === 0) return null

  return (
    <div ref={containerRef} className="border rounded-lg bg-muted/30 p-3">
      <GridLayout
        className="layout"
        layout={currentLayout}
        cols={COLS}
        rowHeight={ROW_HEIGHT}
        width={containerWidth}
        onLayoutChange={handleLayoutChange}
        draggableHandle=".panel-drag-handle"
        isResizable
        isDraggable
        margin={[16, 16]}
      >
        {panels.map(panel => (
          <div key={panel.id} className="grid-item-wrapper">
            <PanelCard
              panel={panel}
              onEdit={onEdit}
              onDelete={onDelete}
              isDraggable
            />
          </div>
        ))}
      </GridLayout>
    </div>
  )
}
