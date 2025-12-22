import { VizConfig } from "@supadmin/types"

interface MetricVizProps {
  data: any[]
  config: VizConfig
}

export function MetricViz({ data, config }: MetricVizProps) {
  // Extract the metric value from the data
  const value =
    data && data.length > 0 ? data[0][config.yAxisKey || "value"] : 0

  // Format large numbers
  const formatNumber = (num: any) => {
    if (typeof num !== "number") {
      return num
    }
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`
    }
    return num.toLocaleString()
  }

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[200px]">
      <div
        className="text-5xl font-bold mb-2"
        style={{ color: config.color || "inherit" }}
      >
        {formatNumber(value)}
      </div>
      <div className="text-sm text-muted-foreground">
        {config.yAxisKey || "Total"}
      </div>
    </div>
  )
}
