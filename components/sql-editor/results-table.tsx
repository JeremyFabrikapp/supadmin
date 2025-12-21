import React from "react"
import { QueryResult } from "../../types/query.types"
import { Button } from "../ui/button"
import { Download } from "lucide-react"

interface ResultsTableProps {
  result: QueryResult | null
}

export function ResultsTable({ result }: ResultsTableProps) {
  if (!result) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Exécutez une requête pour voir les résultats
      </div>
    )
  }

  if (result.error) {
    return (
      <div className="rounded-md bg-destructive/10 p-4 text-destructive">
        <h3 className="font-medium">Erreur SQL</h3>
        <pre className="mt-2 whitespace-pre-wrap text-sm">{result.error}</pre>
      </div>
    )
  }

  if (result.rows.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Aucun résultat trouvé
            {result.executionTime && ` (${result.executionTime}ms)`}
          </div>
        </div>
      </div>
    )
  }

  const columns = Object.keys(result.rows[0])

  const exportCSV = () => {
    if (!result.rows.length) return

    const headers = columns.join(",")
    const csvContent = result.rows
      .map((row: any) => {
        return columns
          .map(col => {
            const val = row[col]
            if (val === null) return "NULL"
            if (typeof val === "object")
              return JSON.stringify(val).replace(/"/g, '""') // Escape quotes
            if (typeof val === "string") return `"${val.replace(/"/g, '""')}"`
            return val
          })
          .join(",")
      })
      .join("\n")

    const blob = new Blob([`${headers}\n${csvContent}`], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `query_results_${new Date().toISOString()}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {result.rows.length} lignes retournées
          {result.executionTime && ` (${result.executionTime}ms)`}
        </div>
        <Button variant="outline" size="sm" onClick={exportCSV}>
          <Download className="mr-2 h-4 w-4" />
          Exporter CSV
        </Button>
      </div>

      <div className="relative flex-1 overflow-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-muted/50">
            <tr className="border-b">
              {columns.map(col => (
                <th
                  key={col}
                  className="h-10 px-4 text-left font-medium text-muted-foreground"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row: any, i: number) => (
              <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                {columns.map(col => (
                  <td
                    key={`${i}-${col}`}
                    className="max-w-[300px] truncate px-4 py-2 font-mono"
                  >
                    {formatValue(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function formatValue(value: any): React.ReactNode {
  if (value === null) return <span className="text-muted-foreground">NULL</span>
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE"
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}
