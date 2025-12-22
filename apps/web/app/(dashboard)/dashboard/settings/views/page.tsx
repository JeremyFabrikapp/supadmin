"use client"

import { useState } from "react"
import type { View } from "@supadmin/types"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@supadmin/ui/card"
import { Button } from "@supadmin/ui/button"
import {
  AlertCircle,
  Eye,
  Trash2,
  RefreshCw,
  CheckCircle,
  Upload,
} from "lucide-react"
import {
  useListViews,
  useVerifyView,
  useDeleteView,
  useCreateView,
} from "@supadmin/hooks/data-sources"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@supadmin/ui/alert-dialog"
import { ViewDemoModal } from "@/components/views/view-demo-modal"

export default function ViewsSettingsPage() {
  const { data: viewsData, isLoading, refetch } = useListViews()
  const { mutateAsync: verifyView, isPending: isVerifying } = useVerifyView()
  const { mutateAsync: deleteView, isPending: isDeleting } = useDeleteView()
  const { isPending: isCreating } = useCreateView()

  const [deletingView, setDeletingView] = useState<string | null>(null)
  const [verifyingView, setVerifyingView] = useState<string | null>(null)
  const [showDemoModal, setShowDemoModal] = useState(false)

  const views = viewsData?.views || []

  /**
   * Check if a view exists
   */
  const handleVerifyView = async (viewName: string) => {
    setVerifyingView(viewName)
    try {
      const result = await verifyView({ viewName })

      if (result.exists) {
        toast.success(`View ${viewName} verified`, {
          description: "The view exists and is accessible",
        })
      } else {
        toast.error(`View ${viewName} not found`, {
          description: "The view does not exist in the database",
        })
      }

      await refetch()
    } catch (error) {
      toast.error("Error during verification", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setVerifyingView(null)
    }
  }

  /**
   * Delete a view
   */
  const handleDeleteView = async (viewName: string) => {
    try {
      await deleteView({ viewName })
      toast.success(`View ${viewName} deleted`)
      await refetch()
    } catch (error) {
      toast.error("Error during deletion", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setDeletingView(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading views...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="rounded-lg border bg-card p-6">
        <h1 className="text-2xl font-bold mb-2">SQL Views</h1>
        <p className="text-muted-foreground">
          Manage PostgreSQL views to simplify access to complex data
        </p>
      </div>

      {/* Connection warning */}
      {viewsData?.error && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-amber-900">
                  Connection not configured
                </p>
                <p className="text-sm text-amber-700">
                  Configure your Supabase credentials in Settings to access SQL views
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button onClick={() => setShowDemoModal(true)} disabled={isCreating}>
          <Upload className="h-4 w-4 mr-2" />
          Load demo views
        </Button>
      </div>

      {/* View list */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Detected Views</CardTitle>
              <CardDescription>
                {views.length} SQL view(s) found
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {views.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Eye className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No SQL views</h3>
              <p className="text-muted-foreground max-w-md">
                SQL views allow you to simplify access to complex data.
                Click on "Load demo views" to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {views.map((view: View) => (
                <div
                  key={view.name}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <Eye className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <code className="text-sm font-mono font-semibold">
                          {view.name}
                        </code>
                      </div>
                      {view.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {view.description}
                        </p>
                      )}
                      {view.createdAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Created at{" "}
                          {new Date(view.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleVerifyView(view.name)}
                      disabled={isVerifying || verifyingView === view.name}
                    >
                      {verifyingView === view.name ? (
                        <>
                          <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Test
                        </>
                      )}
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeletingView(view.name)}
                      disabled={isDeleting}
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

      {/* Additional info */}
      <Card>
        <CardHeader>
          <CardTitle>About SQL Views</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">What is a view?</h3>
            <p className="text-sm text-muted-foreground">
              A SQL view is a stored query that acts as a virtual table.
              It simplifies data access by encapsulating complex joins and calculations,
              making queries simpler and reusable.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Advantages of views</h3>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Simplify complex queries with multiple joins</li>
              <li>Provide an abstraction layer over the schema</li>
              <li>Centralize business logic</li>
              <li>Work perfectly with the Supabase REST API</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Usage examples</h3>
            <p className="text-sm text-muted-foreground">
              Demo views include examples such as enriched user statistics,
              aggregated revenue metrics, and pre-calculated dashboards.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={!!deletingView}
        onOpenChange={() => setDeletingView(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete SQL view?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will permanently delete the view{" "}
              <code>{deletingView}</code> from your database. Panels
              using this view will no longer be able to display data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingView && handleDeleteView(deletingView)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Demo views modal */}
      {showDemoModal && (
        <ViewDemoModal
          isOpen={showDemoModal}
          onClose={() => setShowDemoModal(false)}
          onSuccess={() => {
            refetch()
            setShowDemoModal(false)
          }}
        />
      )}
    </div>
  )
}
