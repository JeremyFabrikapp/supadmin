import { VizConfig, VizType } from "@supadmin/types"
import { useMemo, useState, useEffect, useRef } from "react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from "recharts"

interface ChartVizProps {
  data: any[]
  type: VizType
  config: VizConfig
}

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#ec4899", // pink
]

export function ChartViz({ data, type, config }: ChartVizProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 400, height: 300 })
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateDimensions = () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current)
      }
      resizeTimeoutRef.current = setTimeout(() => {
        const { width, height } = container.getBoundingClientRect()
        if (width > 0 && height > 0) {
          setDimensions({
            width: Math.floor(width),
            height: Math.floor(height),
          })
        }
      }, 100)
    }

    updateDimensions()

    const resizeObserver = new ResizeObserver(updateDimensions)
    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current)
      }
    }
  }, [])

  const chartColor = useMemo(() => config.color || COLORS[0], [config.color])
  const xKey = useMemo(
    () =>
      config.xAxisKey ||
      (data[0] ? Object.keys(data[0])[0] : undefined) ||
      "key",
    [config.xAxisKey, data]
  )
  const yKey = useMemo(
    () =>
      config.yAxisKey ||
      (data[0] ? Object.keys(data[0])[1] : undefined) ||
      "value",
    [config.yAxisKey, data]
  )

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] text-muted-foreground">
        No data available
      </div>
    )
  }

  const renderChart = () => {
    switch (type) {
      case "bar":
        return (
          <BarChart
            data={data}
            width={dimensions.width}
            height={dimensions.height}
          >
            {config.showGrid !== false && (
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            )}
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            {config.showLegend !== false && <Legend />}
            <Bar dataKey={yKey} fill={chartColor} />
          </BarChart>
        )

      case "line":
        return (
          <LineChart
            data={data}
            width={dimensions.width}
            height={dimensions.height}
          >
            {config.showGrid !== false && (
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            )}
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            {config.showLegend !== false && <Legend />}
            <Line
              type="monotone"
              dataKey={yKey}
              stroke={chartColor}
              strokeWidth={2}
            />
          </LineChart>
        )

      case "area":
        return (
          <AreaChart
            data={data}
            width={dimensions.width}
            height={dimensions.height}
          >
            {config.showGrid !== false && (
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            )}
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            {config.showLegend !== false && <Legend />}
            <Area
              type="monotone"
              dataKey={yKey}
              stroke={chartColor}
              fill={chartColor}
              fillOpacity={0.6}
            />
          </AreaChart>
        )

      case "pie":
        const nameKey = config.nameKey || xKey || "name"
        const outerRadius = Math.min(dimensions.width, dimensions.height) / 3
        return (
          <PieChart width={dimensions.width} height={dimensions.height}>
            <Pie
              data={data}
              dataKey={yKey}
              nameKey={nameKey}
              cx="50%"
              cy="50%"
              outerRadius={outerRadius}
              label
            >
              {data.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
            {config.showLegend !== false && <Legend />}
          </PieChart>
        )

      default:
        return null
    }
  }

  return (
    <div ref={containerRef} className="w-full h-[300px]">
      {renderChart()}
    </div>
  )
}
