# Plan: Rich Visualization Panels

## 1. Data Structure Redesign

We need to expand the `Panel` interface to store visualization configuration.

```typescript
// types/panel.types.ts

export type VisualizationType = "bar" | "line" | "pie" | "metric" | "table"
export type DateRangeType = "24h" | "7d" | "30d" | "90d" | "custom"

export interface PanelConfig {
  // Chart Configuration
  xAxisKey?: string // Column for X Axis (e.g., 'date', 'category')
  yAxisKey?: string // Column for Y Axis (e.g., 'count', 'value')
  nameKey?: string // For Pie charts (e.g., 'status')

  // Style
  color?: string // Main color for the chart/metric
  showLegend?: boolean
  showGrid?: boolean
}

export interface Panel {
  id: string
  title: string
  description?: string
  query: string
  createdAt: number

  // Visualization Settings
  type: VisualizationType
  config: PanelConfig

  // Deprecated/Future use (Filtering context)
  dateRange?: {
    type: DateRangeType
    column?: string
  }
}
```

## 2. Component Architecture

### A. `PanelGrid` (Existing Wrapper)

- Iterates over `panels` state.
- Renders `PanelCard` for each item.
- Handles layout (Responsive Grid).

### B. `PanelCard` (Smart Container)

- **Props:** `panel: Panel`, `onEdit: (id) => void`, `onDelete: (id) => void`.
- **Logic:**
  - Executes the `query` (Mocked execution for now, returning dummy data based
    on query type).
  - Switches rendering based on `panel.type`.
- **Sub-components:**
  - `MetricViz`: Big number display + trend indicator.
  - `ChartViz`: Generic wrapper for Recharts (Bar/Line/Pie).
  - `TableViz`: Simple HTML table or mini DataGrid for raw data.

### C. `PanelBuilderSheet` (New "Edit" UI)

- **Component:** `Sheet` (Side Drawer) from shadcn/ui.
- **State:** Local form state initialized with the selected panel.
- **Sections:**
  1.  **General:** Title & Description inputs.
  2.  **Visualization:**
      - **Type Selector:** Segmented control or Radio tiles (Bar | Line | Pie |
        Metric | Table).
      - **Mapping:** Dropdowns to select columns for X/Y axes. (Ideally parses
        specific columns from the query or mock results).
  3.  **Data:**
      - SQL Editor (Textarea).
      - "Run Query" button (to refresh column options).

## 3. Library Selection

- **Charts:** `recharts` (Standard in React ecosystem, composable, responsive).
- **Icons:** `lucide-react` (Already installed).
- **UI:** `shadcn/ui` (Sheet, Form, Select, Tabs - Existing in project).

## 4. Implementation Steps (Todo List)

### Phase 1: Setup & Types

1.  [ ] Install `recharts`: `pnpm add recharts`.
2.  [ ] Create `types/panel.types.ts` with the new definitions.
3.  [ ] Create mock data generator utility (to simulate SQL results for charts).

### Phase 2: Components

4.  [ ] Create `components/panels/panel-card.tsx`.
    - Implement the switch logic for visualization types.
    - Integrate Recharts for Bar, Line, Pie.
5.  [ ] Create `components/panels/panel-builder.tsx`.
    - Implement the Sheet UI.
    - Form controls for Title, Type, and Config (X/Y Keys).
    - Mock logic to "extract" columns from the query to populate dropdowns.

### Phase 3: Integration

6.  [ ] Update `app/(dashboard)/dashboard/panels/page.tsx`.
    - Replace existing `Card` mapping with `PanelCard`.
    - Add state for `editingPanelId` (controls Sheet visibility).
    - Integrate `PanelBuilderSheet` for both Creating (New) and Editing.
    - Update `handleGenerate` to produce a default 'table' or 'metric' panel
      initially.

## 5. Mock Data Strategy

Since we don't have a real SQL runner connected to arbitrary visualizations yet,
we will create a helper `usePanelData(query)` hook that returns plausible data
shapes based on keywords in the query:

- If query contains "count", return a single number.
- If query contains "group by date", return time-series data.
- Default: return generic tabular data.
