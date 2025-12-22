"use client"

import { useState } from "react"
import type { RpcFunctionInfo } from "@supadmin/types"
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
  Database,
  Trash2,
  RefreshCw,
  CheckCircle,
} from "lucide-react"
import {
  useListRpcFunctions,
  useVerifyRpcFunction,
  useDeleteRpcFunction,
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

export default function RpcSettingsPage() {
  const { data: rpcFunctionsData, isLoading, refetch } = useListRpcFunctions()
  const { mutateAsync: verifyFunction, isPending: isVerifying } =
    useVerifyRpcFunction()
  const { mutateAsync: deleteFunction, isPending: isDeleting } =
    useDeleteRpcFunction()

  const [deletingFunction, setDeletingFunction] = useState<string | null>(null)
  const [verifyingFunction, setVerifyingFunction] = useState<string | null>(
    null
  )

  const rpcFunctions = rpcFunctionsData?.functions || []

  /**
   * Verify an RPC function existence
   */
  const handleVerifyFunction = async (functionName: string) => {
    setVerifyingFunction(functionName)
    try {
      const result = await verifyFunction({ functionName })

      if (result.exists) {
        toast.success(`Function ${functionName} verified`, {
          description: "The function exists and is accessible",
        })
      } else {
        toast.error(`Function ${functionName} not found`, {
          description: "The function does not exist in the database",
        })
      }

      await refetch()
    } catch (error) {
      toast.error("Error during verification", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setVerifyingFunction(null)
    }
  }

  /**
   * Delete an RPC function
   */
  const handleDeleteFunction = async (functionName: string) => {
    try {
      await deleteFunction({ functionName })
      toast.success(`Function ${functionName} deleted`)
      await refetch()
    } catch (error) {
      toast.error("Error during deletion", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setDeletingFunction(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">
            Loading RPC functions...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="rounded-lg border bg-card p-6">
        <h1 className="text-2xl font-bold mb-2">RPC Functions</h1>
        <p className="text-muted-foreground">
          Manage PostgreSQL functions used by your complex panels
          (aggregations, GROUP BY, etc.)
        </p>
      </div>

      {/* Warning if no connection */}
      {rpcFunctionsData?.error && (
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
                  RPC functions
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* RPC functions list */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Detected Functions</CardTitle>
              <CardDescription>
                {rpcFunctions.length} RPC function(s) found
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
          {rpcFunctions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Database className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                No RPC functions
              </h3>
              <p className="text-muted-foreground max-w-md">
                RPC functions will be created automatically when you
                create panels with complex queries (aggregations,
                GROUP BY, etc.)
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {rpcFunctions.map((func: RpcFunctionInfo) => (
                <div
                  key={func.name}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <Database className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <code className="text-sm font-mono font-semibold">
                          {func.name}()
                        </code>
                      </div>
                      {func.createdAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Created at{" "}
                          {new Date(func.createdAt).toLocaleDateString(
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
                      onClick={() => handleVerifyFunction(func.name)}
                      disabled={isVerifying || verifyingFunction === func.name}
                    >
                      {verifyingFunction === func.name ? (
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
                      onClick={() => setDeletingFunction(func.name)}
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
          <CardTitle>About RPC Functions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">When are they created?</h3>
            <p className="text-sm text-muted-foreground">
              RPC functions are automatically created when you create
              a panel with a query containing aggregations (COUNT, SUM,
              AVG, etc.) or GROUP BY. Since Supabase's REST API doesn't
              support these operations directly, a PostgreSQL function is required.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">How to manage them?</h3>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>
                Use "Test" to verify that a function exists and is
                accessible
              </li>
              <li>Use "Delete" to remove an unused function</li>
              <li>
                Functions are named automatically:{" "}
                <code className="text-xs">supadmin_panel_[panel-id]</code>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Security</h3>
            <p className="text-sm text-muted-foreground">
              All RPC functions are created with{" "}
              <code className="text-xs">SECURITY DEFINER</code> and limited to the
              <code className="text-xs">authenticated</code> role. They
              execute within your database's security context.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={!!deletingFunction}
        onOpenChange={() => setDeletingFunction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete RPC function?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will permanently delete the function{" "}
              <code>{deletingFunction}</code> from your database.
              Panels using this function will no longer be able to display
              data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deletingFunction && handleDeleteFunction(deletingFunction)
              }
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
