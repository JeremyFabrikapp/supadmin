"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Eye, FunctionSquare, FileText, Search, Plus } from "lucide-react"
import { useListViews } from "@/hooks/use-views"
import { useListRpcFunctions } from "@/hooks/use-rpc-functions"
import { useDataSourcesStore } from "@/lib/stores/data-sources-store"
import { ViewsTab } from "@/components/data-sources/views-tab"
import { FunctionsTab } from "@/components/data-sources/functions-tab"
import { QueriesTab } from "@/components/data-sources/queries-tab"

export default function DataSourcesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("views")

  const { data: viewsData } = useListViews()
  const { data: functionsData } = useListRpcFunctions()
  const { savedQueries } = useDataSourcesStore()

  const views = viewsData?.views || []
  const functions = functionsData?.functions || []

  // Count sources
  const counts = {
    views: views.length,
    functions: functions.length,
    queries: savedQueries.length,
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="rounded-lg border bg-card p-6">
        <h1 className="text-2xl font-bold mb-2">Data Sources</h1>
        <p className="text-muted-foreground">
          Manage all your reusable data sources in one place. These can be used
          when creating panels.
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search data sources..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="views" className="gap-2">
            <Eye className="h-4 w-4" />
            Views
            {counts.views > 0 && (
              <span className="ml-1 text-xs bg-muted px-1.5 py-0.5 rounded">
                {counts.views}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="functions" className="gap-2">
            <FunctionSquare className="h-4 w-4" />
            Functions
            {counts.functions > 0 && (
              <span className="ml-1 text-xs bg-muted px-1.5 py-0.5 rounded">
                {counts.functions}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="queries" className="gap-2">
            <FileText className="h-4 w-4" />
            Saved Queries
            {counts.queries > 0 && (
              <span className="ml-1 text-xs bg-muted px-1.5 py-0.5 rounded">
                {counts.queries}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="views">
          <ViewsTab searchQuery={searchQuery} />
        </TabsContent>

        <TabsContent value="functions">
          <FunctionsTab searchQuery={searchQuery} />
        </TabsContent>

        <TabsContent value="queries">
          <QueriesTab searchQuery={searchQuery} />
        </TabsContent>
      </Tabs>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>About Data Sources</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Views
            </h3>
            <p className="text-sm text-muted-foreground">
              Database views are virtual tables that simplify complex queries.
              They're perfect for read-only dashboards and can combine data from
              multiple tables.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <FunctionSquare className="h-4 w-4" />
              Functions
            </h3>
            <p className="text-sm text-muted-foreground">
              PostgreSQL functions can perform calculations, transformations,
              and even actions with side effects. Use them for dynamic data or
              operations.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Saved Queries
            </h3>
            <p className="text-sm text-muted-foreground">
              Save frequently used SQL queries for reuse across panels. These
              are stored locally and can be organized with names and
              descriptions.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
