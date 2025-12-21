import React, { useState } from "react"
import { useQueryStore } from "@supadmin/lib/stores"
import { Button } from "@supadmin/ui/button"
import { Input } from "@supadmin/ui/input"
import { Star, Clock, Search, Trash2, Play } from "lucide-react"
import { cn, formatSQL } from "@supadmin/lib/utils"

interface QueryHistoryProps {
  onSelectQuery: (query: string) => void
}

export function QueryHistory({ onSelectQuery }: QueryHistoryProps) {
  const { history, toggleFavorite, removeFromHistory, clearHistory } =
    useQueryStore()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | "favorites">("all")

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.query
      .toLowerCase()
      .includes(search.toLowerCase())
    const matchesFilter = filter === "all" || item.favorite
    return matchesSearch && matchesFilter
  })

  return (
    <div className="flex h-full flex-col border-r bg-muted/20">
      <div className="border-b p-4">
        <h2 className="mb-4 text-lg font-semibold">Historique</h2>
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              className="pl-8"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={filter === "all" ? "secondary" : "ghost"}
              size="sm"
              className="flex-1"
              onClick={() => setFilter("all")}
            >
              <Clock className="mr-2 h-3 w-3" />
              Tout
            </Button>
            <Button
              variant={filter === "favorites" ? "secondary" : "ghost"}
              size="sm"
              className="flex-1"
              onClick={() => setFilter("favorites")}
            >
              <Star className="mr-2 h-3 w-3" />
              Favoris
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {filteredHistory.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            Aucune requête trouvée
          </div>
        ) : (
          <div className="space-y-2">
            {filteredHistory.map(item => (
              <div
                key={item.id}
                className="group relative flex flex-col gap-2 rounded-md border bg-background p-3 hover:bg-accent/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <pre className="line-clamp-3 flex-1 overflow-hidden text-xs font-mono text-muted-foreground">
                    {formatSQL(item.query)}
                  </pre>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-6 w-6",
                      item.favorite && "text-yellow-500 hover:text-yellow-600"
                    )}
                    onClick={e => {
                      e.stopPropagation()
                      toggleFavorite(item.id)
                    }}
                  >
                    <Star
                      className={cn("h-3 w-3", item.favorite && "fill-current")}
                    />
                  </Button>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 hover:bg-background"
                      onClick={e => {
                        e.stopPropagation()
                        removeFromHistory(item.id)
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="default"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => onSelectQuery(item.query)}
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="border-t p-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-muted-foreground hover:text-destructive"
            onClick={clearHistory}
          >
            <Trash2 className="mr-2 h-3 w-3" />
            Effacer l'historique
          </Button>
        </div>
      )}
    </div>
  )
}
