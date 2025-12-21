"use client"

import { View } from "@supadmin/types"
import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Eye,
  RefreshCw,
  Trash2,
  CheckCircle,
  Upload,
  AlertCircle,
} from "lucide-react"
import { useListViews, useVerifyView, useDeleteView } from "@supadmin/hooks/data-sources"
import { ViewDemoModal } from "@/components/views/view-demo-modal"
import { RlsStatusIndicatorCompact } from "@/components/views/rls-status-indicator"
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
} from "@/components/ui/alert-dialog"

interface ViewsTabProps {
  searchQuery: string
}

export function ViewsTab({ searchQuery }: ViewsTabProps) {
  const { data: viewsData, isLoading, refetch } = useListViews()
  const { mutateAsync: verifyView, isPending: isVerifying } = useVerifyView()
  const { mutateAsync: deleteView, isPending: isDeleting } = useDeleteView()

  const [deletingView, setDeletingView] = useState<string | null>(null)
  const [verifyingView, setVerifyingView] = useState<string | null>(null)
  const [showDemoModal, setShowDemoModal] = useState(false)

  const views = viewsData?.views || []
  const filteredViews = views.filter(
    (v: View) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleVerifyView = async (viewName: string) => {
    setVerifyingView(viewName)
    try {
      const result = await verifyView({ viewName })

      if (result.exists) {
        toast.success(`View ${viewName} verified`)
      } else {
        toast.error(`View ${viewName} not found`)
      }

      await refetch()
    } catch (error) {
      toast.error("Verification failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setVerifyingView(null)
    }
  }

  const handleDeleteView = async (viewName: string) => {
    try {
      await deleteView({ viewName })
      toast.success(`View ${viewName} deleted`)
      await refetch()
    } catch (error) {
      toast.error("Delete failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setDeletingView(null)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
            <p className="text-muted-foreground">Loading views...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (viewsData?.error) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium text-amber-900">
                Connection not configured
              </p>
              <p className="text-sm text-amber-700">
                Configure your Supabase credentials in Settings to access
                database views
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Database Views</CardTitle>
              <CardDescription>
                {filteredViews.length} view(s) found
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDemoModal(true)}
              >
                <Upload className="h-4 w-4 mr-2" />
                Load Demo Views
              </Button>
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
          </div>
        </CardHeader>
        <CardContent>
          {filteredViews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Eye className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No views found</h3>
              <p className="text-muted-foreground max-w-md">
                Create database views to simplify complex queries. Click "Load
                Demo Views" to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredViews.map((view: View) => (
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
                        <RlsStatusIndicatorCompact
                          rlsEnabled={view.rls_enabled}
                          rlsForced={view.rls_forced}
                          policyCount={view.policy_count}
                          securityInvoker={view.security_invoker}
                          policiesSql={view.policies_sql}
                        />
                      </div>
                      {view.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {view.description}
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

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deletingView}
        onOpenChange={() => setDeletingView(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete view?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the view <code>{deletingView}</code>{" "}
              from your database. Panels using this view will no longer work.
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

      {/* Demo Views Modal */}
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
    </>
  )
}
