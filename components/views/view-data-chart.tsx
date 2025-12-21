import { ViewData } from "@/hooks/use-view-data"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { BarChart } from "lucide-react"

interface ViewDataChartProps {
  data: ViewData
}

export function ViewDataChart({ data }: ViewDataChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Chart View</CardTitle>
        <CardDescription>Chart visualization coming soon</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <BarChart className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Chart visualization will be available in a future update
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {data.rows.length} rows × {data.columns.length} columns
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
