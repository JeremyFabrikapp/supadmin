import React, { useState } from "react"
import { useSqlQuery } from "../../hooks/use-sql-query"
import { Button } from "../ui/button"
import { Play, Loader2, AlertTriangle } from "lucide-react"
import { ResultsTable } from "./results-table"
import { QueryHistory } from "./query-history"
import { cn, formatSQL } from "../../lib/utils"

export function SQLEditor() {
  const [query, setQuery] = useState("")
  const { executeQuery, isLoading, data, error } = useSqlQuery()

  const handleRun = () => {
    if (!query.trim()) return
    executeQuery(query)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      handleRun()
    }
  }

  // Basic syntax highlighting (very primitive)
  const renderHighlightedCode = (code: string) => {
    return code.split(/(\s+)/).map((part, i) => {
      const upper = part.toUpperCase()
      if (
        [
          "SELECT",
          "FROM",
          "WHERE",
          "INSERT",
          "UPDATE",
          "DELETE",
          "DROP",
          "TRUNCATE",
          "CREATE",
          "ALTER",
          "JOIN",
          "LEFT",
          "RIGHT",
          "INNER",
          "OUTER",
          "ON",
          "AND",
          "OR",
          "NOT",
          "NULL",
          "IS",
          "IN",
          "BETWEEN",
          "LIKE",
          "ORDER",
          "BY",
          "GROUP",
          "HAVING",
          "LIMIT",
          "OFFSET",
        ].includes(upper)
      ) {
        return (
          <span key={i} className="text-blue-500 font-bold">
            {part}
          </span>
        )
      }
      if (upper.startsWith("'") && upper.endsWith("'")) {
        return (
          <span key={i} className="text-green-600">
            {part}
          </span>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      <div className="w-64 flex-none">
        <QueryHistory onSelectQuery={q => setQuery(formatSQL(q))} />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4 overflow-hidden">
        <div className="flex flex-col gap-2 rounded-md border bg-background p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl font-bold">Éditeur SQL</h1>
            <Button onClick={handleRun} disabled={isLoading || !query.trim()}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              Exécuter (Cmd+Enter)
            </Button>
          </div>

          <div className="relative min-h-[200px] rounded-md border font-mono text-sm">
            <textarea
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="absolute inset-0 h-full w-full resize-none bg-transparent p-4 font-mono text-sm outline-none z-10"
              placeholder="SELECT * FROM table_name..."
              spellCheck={false}
            />
            {/* Highlighting overlay (not perfect, but better than nothing) 
                    Note: In a real app, use Monaco Editor or CodeMirror
                */}
            <div
              className="absolute inset-0 h-full w-full p-4 pointer-events-none whitespace-pre-wrap text-transparent bg-transparent z-0"
              aria-hidden="true"
            >
              {query}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertTriangle className="h-3 w-3 text-yellow-500" />
            <span>
              Attention : Les requêtes destructives (DROP, TRUNCATE) ne sont pas
              annulables.
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-hidden rounded-md border bg-background shadow-sm p-4">
          {error ? (
            <div className="rounded-md bg-destructive/10 p-4 text-destructive">
              <h3 className="font-medium">Erreur</h3>
              <pre className="mt-2 whitespace-pre-wrap text-sm">
                {error.message}
              </pre>
            </div>
          ) : (
            <ResultsTable result={data || null} />
          )}
        </div>
      </div>
    </div>
  )
}
