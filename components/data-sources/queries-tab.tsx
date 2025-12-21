"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  Clock,
  TrendingUp,
  Save,
  X,
} from "lucide-react"
import { useDataSourcesStore } from "@/lib/stores/data-sources-store"
import { useQueryStore } from "@/lib/stores/query-store"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { formatSQL } from "@/lib/utils"

interface QueriesTabProps {
  searchQuery: string
}

export function QueriesTab({ searchQuery }: QueriesTabProps) {
  const { savedQueries, saveQuery, updateQuery, deleteQuery } =
    useDataSourcesStore()
  const { history } = useQueryStore()

  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [editingQuery, setEditingQuery] = useState<any>(null)
  const [deletingQuery, setDeletingQuery] = useState<any>(null)

  // Form state
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [query, setQuery] = useState("")

  const filteredQueries = savedQueries.filter(
    q =>
      q.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.query.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCreate = () => {
    if (!name.trim() || !query.trim()) {
      toast.error("Name and query are required")
      return
    }

    saveQuery(query.trim(), name.trim(), description.trim())
    toast.success("Query saved successfully")

    // Reset form
    setName("")
    setDescription("")
    setQuery("")
    setShowCreateDialog(false)
  }

  const handleEdit = () => {
    if (!editingQuery || !name.trim() || !query.trim()) return

    updateQuery(editingQuery.id, {
      name: name.trim(),
      description: description.trim(),
      query: query.trim(),
    })

    toast.success("Query updated successfully")
    setEditingQuery(null)
  }

  const handleDelete = () => {
    if (!deletingQuery) return

    deleteQuery(deletingQuery.id)
    toast.success("Query deleted successfully")
    setDeletingQuery(null)
  }

  const handleImportFromHistory = (historyItem: any) => {
    setQuery(formatSQL(historyItem.query))
    setName(historyItem.name || "")
    setShowCreateDialog(true)
  }

  const openEditDialog = (query: any) => {
    setEditingQuery(query)
    setName(query.name)
    setDescription(query.description || "")
    setQuery(formatSQL(query.query))
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Saved Queries</CardTitle>
              <CardDescription>
                {filteredQueries.length} saved quer
                {filteredQueries.length === 1 ? "y" : "ies"}
              </CardDescription>
            </div>
            <Button size="sm" onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Save Query
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {filteredQueries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No saved queries</h3>
              <p className="text-muted-foreground max-w-md">
                Save frequently used SQL queries for reuse across panels. You
                can import queries from your history or create new ones.
              </p>
              {history.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => setShowCreateDialog(true)}
                >
                  Import from History
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredQueries.map(query => (
                <div
                  key={query.id}
                  className="flex items-start justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-semibold text-sm">{query.name}</h4>
                      {query.description && (
                        <p className="text-sm text-muted-foreground">
                          {query.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Created{" "}
                          {new Date(query.createdAt).toLocaleDateString()}
                        </span>
                        {query.usageCount > 0 && (
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Used {query.usageCount} time
                            {query.usageCount !== 1 && "s"}
                          </span>
                        )}
                      </div>
                      <pre className="text-xs bg-muted p-2 rounded mt-2 overflow-x-auto">
                        <code>{formatSQL(query.query)}</code>
                      </pre>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(query)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeletingQuery(query)}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog
        open={showCreateDialog || !!editingQuery}
        onOpenChange={open => {
          if (!open) {
            setShowCreateDialog(false)
            setEditingQuery(null)
            setName("")
            setDescription("")
            setQuery("")
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingQuery ? "Edit" : "Save"} Query</DialogTitle>
            <DialogDescription>
              {editingQuery
                ? "Update the saved query details"
                : "Save a SQL query for reuse across panels"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g., Active Users Count"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="description">Description (optional)</Label>
              <Input
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="e.g., Count of users who logged in within the last 30 days"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="query">SQL Query</Label>
              <Textarea
                id="query"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="SELECT COUNT(*) FROM users WHERE..."
                rows={8}
                className="mt-1 font-mono text-sm"
              />
            </div>

            {!editingQuery && history.length > 0 && !query && (
              <div>
                <Label>Or import from recent queries</Label>
                <div className="mt-2 max-h-48 overflow-y-auto space-y-2">
                  {history.slice(0, 5).map(item => (
                    <div
                      key={item.id}
                      className="p-2 text-xs bg-muted rounded cursor-pointer hover:bg-muted/80"
                      onClick={() => setQuery(formatSQL(item.query))}
                    >
                      <code className="line-clamp-2">
                        {formatSQL(item.query)}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateDialog(false)
                setEditingQuery(null)
                setName("")
                setDescription("")
                setQuery("")
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={editingQuery ? handleEdit : handleCreate}
              disabled={!name.trim() || !query.trim()}
            >
              <Save className="h-4 w-4 mr-2" />
              {editingQuery ? "Update" : "Save"} Query
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deletingQuery}
        onOpenChange={() => setDeletingQuery(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete saved query?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingQuery?.name}"? Panels
              using this query will need to be updated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
