import { ViewData } from "@supadmin/hooks/data-sources"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface ViewMetricCardProps {
  data: ViewData
}

export function ViewMetricCard({ data }: ViewMetricCardProps) {
  // Detect numeric columns
  const numericColumns = data.columns.filter(col => {
    const firstValue = data.rows[0]?.[col]
    return typeof firstValue === "number"
  })

  if (data.rows.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No data to display
      </div>
    )
  }

  // If single row, show all values as metrics
  if (data.rows.length === 1) {
    const row = data.rows[0]
    if (!row) return null
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.columns.map(column => (
          <Card key={column}>
            <CardHeader className="pb-2">
              <CardDescription className="text-sm font-mono">
                {column}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatMetricValue(row[column])}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  // For multiple rows, show aggregated metrics for numeric columns
  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground mb-4">
        Showing summary statistics for {data.rows.length} rows
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {numericColumns.map(column => {
          const values = data.rows
            .map(row => row[column])
            .filter(v => typeof v === "number")
          const sum = values.reduce((acc, val) => acc + val, 0)
          const avg = sum / values.length
          const min = Math.min(...values)
          const max = Math.max(...values)

          return (
            <Card key={column}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-mono">{column}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="font-semibold">
                    {formatMetricValue(sum)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Average</span>
                  <span className="font-semibold">
                    {formatMetricValue(avg)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Min</span>
                  <span className="font-semibold">
                    {formatMetricValue(min)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Max</span>
                  <span className="font-semibold">
                    {formatMetricValue(max)}
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {/* Count metric for all data */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Row Count</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data.rows.length}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function formatMetricValue(value: any): string {
  if (value === null) return "NULL"
  if (value === undefined) return "N/A"
  if (typeof value === "number") {
    // Format large numbers with commas
    return value.toLocaleString()
  }
  if (typeof value === "boolean") return value ? "Yes" : "No"
  if (value instanceof Date) return value.toLocaleDateString()
  return String(value)
}
