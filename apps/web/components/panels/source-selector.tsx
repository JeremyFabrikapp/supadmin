"use client"

import { useState } from "react"
import { SourceType, View, RpcFunction } from "@supadmin/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Card } from "@/components/ui/card"
import {
  Eye,
  FunctionSquare,
  Table,
  FileText,
  Search,
  Plus,
  Clock,
  TrendingUp,
  CheckCircle2,
  X,
  ChevronDown,
} from "lucide-react"
import { useListViews } from "@supadmin/hooks/data-sources"
import { useListRpcFunctions } from "@supadmin/hooks/data-sources"
import { useDataSourcesStore } from "@supadmin/lib/stores"
import { cn } from "@supadmin/lib/utils"
import Link from "next/link"

interface SourceSelectorProps {
  sourceType: SourceType
  sourceName: string
  onSourceSelect: (name: string) => void
  onSourceTypeChange: (type: SourceType) => void
}

const SOURCE_TYPES = [
  {
    type: "view" as const,
    label: "View",
    icon: Eye,
    description: "Database views for read-only data",
  },
  {
    type: "function" as const,
    label: "Function",
    icon: FunctionSquare,
    description: "PostgreSQL functions",
  },
  {
    type: "query" as const,
    label: "Saved Query",
    icon: FileText,
    description: "Reusable SQL queries",
  },
  {
    type: "table" as const,
    label: "Table",
    icon: Table,
    description: "Query tables directly",
  },
]

export function SourceSelector({
  sourceType,
  sourceName,
  onSourceSelect,
  onSourceTypeChange,
}: SourceSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [showList, setShowList] = useState(false)

  const { data: viewsData } = useListViews()
  const { data: functionsData } = useListRpcFunctions()
  const { savedQueries } = useDataSourcesStore()

  const views = viewsData?.views || []
  const functions = functionsData?.functions || []

  // Filter sources based on search
  const getFilteredSources = () => {
    const query = searchQuery.toLowerCase()

    switch (sourceType) {
      case "view":
        return views.filter(
          (v: View) =>
            v.name.toLowerCase().includes(query) ||
            v.description?.toLowerCase().includes(query)
        )
      case "function":
        return functions.filter((f: RpcFunction) =>
          f.name.toLowerCase().includes(query)
        )
      case "query":
        return savedQueries.filter(
          q =>
            q.name.toLowerCase().includes(query) ||
            q.description?.toLowerCase().includes(query) ||
            q.query.toLowerCase().includes(query)
        )
      case "table":
        return [] // Tables are entered manually
    }
  }

  const filteredSources = getFilteredSources()

  return (
    <div className="space-y-4">
      {/* Source Type Selection */}
      <div>
        <Label>Data Source Type</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {SOURCE_TYPES.map(({ type, label, icon: Icon, description }) => (
            <button
              key={type}
              onClick={() => {
                onSourceTypeChange(type)
                onSourceSelect("")
                setSearchQuery("")
              }}
              className={cn(
                "flex flex-col gap-1.5 p-3 rounded-lg border transition-colors text-left",
                sourceType === type
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background hover:bg-muted border-border"
              )}
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{label}</span>
              </div>
              <p
                className={cn(
                  "text-xs",
                  sourceType === type ? "opacity-90" : "text-muted-foreground"
                )}
              >
                {description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Source Selection */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <Label>
            Select{" "}
            {sourceType === "view"
              ? "View"
              : sourceType === "function"
                ? "Function"
                : sourceType === "query"
                  ? "Saved Query"
                  : "Table"}
          </Label>
          {sourceType !== "table" && (
            <Button variant="link" size="sm" className="h-auto p-0" asChild>
              <Link href="/dashboard/settings/data-sources">
                <Plus className="h-3 w-3 mr-1" />
                Manage Sources
              </Link>
            </Button>
          )}
        </div>

        {sourceType === "table" ? (
          <Input
            placeholder="Enter table name"
            value={sourceName}
            onChange={e => onSourceSelect(e.target.value)}
          />
        ) : (
          <>
            {/* Show selected source or list */}
            {sourceName && !showList ? (
              <Card className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-sm truncate">
                        {sourceName}
                      </div>
                      {(() => {
                        const selectedSource = filteredSources.find(
                          (s: any) => s.name === sourceName
                        )
                        return selectedSource &&
                          "description" in selectedSource &&
                          selectedSource.description ? (
                          <p className="text-xs text-muted-foreground truncate">
                            {selectedSource.description}
                          </p>
                        ) : null
                      })()}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowList(true)}
                      className="h-8 px-2"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        onSourceSelect("")
                        setShowList(false)
                      }}
                      className="h-8 px-2"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <>
                {/* Search for views/functions/queries */}
                {filteredSources.length > 5 && (
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={`Search ${sourceType}s...`}
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                )}

                {filteredSources.length === 0 ? (
                  <Card className="p-6">
                    <div className="text-center text-muted-foreground">
                      <p className="text-sm">No {sourceType}s found</p>
                      <Button variant="link" size="sm" className="mt-2" asChild>
                        <Link href="/dashboard/settings/data-sources">
                          Create your first {sourceType}
                        </Link>
                      </Button>
                    </div>
                  </Card>
                ) : (
                  <ScrollArea className="h-[200px] border rounded-md">
                    <div className="p-2 space-y-1">
                      {filteredSources.map((source: any) => (
                        <button
                          key={source.name || source.id}
                          onClick={() => {
                            onSourceSelect(source.name)
                            setShowList(false)
                          }}
                          className={cn(
                            "w-full text-left p-3 rounded-md transition-colors",
                            sourceName === source.name
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted"
                          )}
                        >
                          <div className="space-y-1">
                            <div className="font-medium text-sm">
                              {source.name}
                            </div>
                            {source.description && (
                              <p
                                className={cn(
                                  "text-xs",
                                  sourceName === source.name
                                    ? "opacity-90"
                                    : "text-muted-foreground"
                                )}
                              >
                                {source.description}
                              </p>
                            )}
                            {sourceType === "query" &&
                              source.usageCount > 0 && (
                                <div
                                  className={cn(
                                    "flex items-center gap-3 text-xs",
                                    sourceName === source.name
                                      ? "opacity-80"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  <span className="flex items-center gap-1">
                                    <TrendingUp className="h-3 w-3" />
                                    Used {source.usageCount} time
                                    {source.usageCount !== 1 && "s"}
                                  </span>
                                  {source.lastUsedAt && (
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {new Date(
                                        source.lastUsedAt
                                      ).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>
                              )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
