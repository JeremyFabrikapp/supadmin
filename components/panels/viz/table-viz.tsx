import { VizConfig } from "@/types/panel"

interface TableVizProps {
  data: any[]
  config: VizConfig
}

export function TableViz({ data, config }: TableVizProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[200px] text-muted-foreground">
        No data available
      </div>
    )
  }

  // Get column names from the first data item
  const columns = Object.keys(data[0])

  return (
    <div className="overflow-auto max-h-[400px]">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-muted">
          <tr>
            {columns.map(column => (
              <th key={column} className="px-3 py-2 text-left font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} className="border-t border-border">
              {columns.map(column => (
                <td
                  key={column}
                  className="px-3 py-2 max-w-[300px] truncate"
                  title={
                    typeof row[column] === "object" && row[column] !== null
                      ? JSON.stringify(row[column], null, 2)
                      : String(row[column])
                  }
                >
                  {typeof row[column] === "object" && row[column] !== null
                    ? JSON.stringify(row[column])
                    : String(row[column])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
