"use client"

import { useState } from "react"
import type { View } from "@supadmin/types"
import { useListViews } from "@supadmin/hooks/data-sources"
import { useViewData } from "@supadmin/hooks/data-sources"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
  Eye,
  RefreshCw,
  Settings,
  Table,
  BarChart,
  PieChart,
} from "lucide-react"
import Link from "next/link"
import { ViewDataTable } from "@/components/views/view-data-table"
import { ViewDataChart } from "@/components/views/view-data-chart"
import { ViewMetricCard } from "@/components/views/view-metric-card"
import { RlsStatusIndicatorCompact } from "@/components/views/rls-status-indicator"

type DisplayMode = "table" | "chart" | "metric"

export default function ViewsPage() {
  const [selectedView, setSelectedView] = useState<string>("")
  const [displayMode, setDisplayMode] = useState<DisplayMode>("table")
  const { data: viewsData, isLoading: viewsLoading } = useListViews()
  const {
    data,
    isLoading: dataLoading,
    error,
    refetch,
  } = useViewData(selectedView)

  const views = viewsData?.views || []

  const getDisplayModeIcon = (mode: DisplayMode) => {
    switch (mode) {
      case "table":
        return <Table className="h-4 w-4" />
      case "chart":
        return <BarChart className="h-4 w-4" />
      case "metric":
        return <PieChart className="h-4 w-4" />
    }
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">View Browser</h1>
          <p className="text-muted-foreground mt-1">
            Browse and visualize data from your SQL views
          </p>
        </div>
        <Link href="/dashboard/settings/views">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Manage Views
          </Button>
        </Link>
      </div>

      {/* View Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select a View</CardTitle>
          <CardDescription>Choose a view to display its data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Select
                value={selectedView}
                onValueChange={setSelectedView}
                disabled={viewsLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a view to query" />
                </SelectTrigger>
                <SelectContent>
                  {views.map((view: View) => (
                    <SelectItem key={view.name} value={view.name}>
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        <span className="font-mono">{view.name}</span>
                        <RlsStatusIndicatorCompact
                          rlsEnabled={view.rls_enabled}
                          rlsForced={view.rls_forced}
                          policyCount={view.policy_count}
                          securityInvoker={view.security_invoker}
                          policiesSql={view.policies_sql}
                        />
                      </div>
                      {view.description && (
                        <p className="text-xs text-muted-foreground mt-1 ml-6">
                          {view.description}
                        </p>
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedView && (
              <div className="flex gap-2">
                <Select
                  value={displayMode}
                  onValueChange={value => setDisplayMode(value as DisplayMode)}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="table">
                      <div className="flex items-center gap-2">
                        <Table className="h-4 w-4" />
                        <span>Table View</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="chart">
                      <div className="flex items-center gap-2">
                        <BarChart className="h-4 w-4" />
                        <span>Chart View</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="metric">
                      <div className="flex items-center gap-2">
                        <PieChart className="h-4 w-4" />
                        <span>Metric Cards</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  onClick={() => refetch()}
                  disabled={dataLoading}
                  size="icon"
                  variant="outline"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${dataLoading ? "animate-spin" : ""}`}
                  />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Data Display */}
      {selectedView && (
        <Card className="flex-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getDisplayModeIcon(displayMode)}
                <CardTitle className="font-mono">{selectedView}</CardTitle>
              </div>
              {data && (
                <span className="text-sm text-muted-foreground">
                  {data.rows.length} rows
                </span>
              )}
            </div>
            {views.find((v: View) => v.name === selectedView)?.description && (
              <CardDescription>
                {views.find((v: View) => v.name === selectedView)?.description}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="text-center py-12">
                <p className="text-destructive">{error.message}</p>
              </div>
            ) : dataLoading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : data ? (
              <>
                {displayMode === "table" && <ViewDataTable data={data} />}
                {displayMode === "chart" && <ViewDataChart data={data} />}
                {displayMode === "metric" && <ViewMetricCard data={data} />}
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                Select a view to display data
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!viewsLoading && views.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Eye className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Views Found</h3>
            <p className="text-muted-foreground text-center max-w-md mb-4">
              Create views to simplify data access and enable visualization.
            </p>
            <Link href="/dashboard/settings/views">
              <Button>
                <Settings className="h-4 w-4 mr-2" />
                Manage Views
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
