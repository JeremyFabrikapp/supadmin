import { ViewData } from "@supadmin/hooks/data-sources"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

interface ViewDataTableProps {
  data: ViewData
}

export function ViewDataTable({ data }: ViewDataTableProps) {
  if (data.rows.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No data found in this view
      </div>
    )
  }

  // Format cell value for display
  const formatValue = (value: any): string => {
    if (value === null) return "NULL"
    if (value === undefined) return ""
    if (typeof value === "object") return JSON.stringify(value)
    if (typeof value === "boolean") return value ? "true" : "false"
    if (typeof value === "number") return value.toLocaleString()
    return String(value)
  }

  return (
    <ScrollArea className="h-[600px] w-full rounded-md border">
      <Table>
        <TableHeader className="sticky top-0 bg-background z-10">
          <TableRow>
            {data.columns.map(column => (
              <TableHead key={column} className="font-mono text-xs">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.rows.map((row, index) => (
            <TableRow key={index}>
              {data.columns.map(column => (
                <TableCell key={column} className="font-mono text-xs">
                  {formatValue(row[column])}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}
