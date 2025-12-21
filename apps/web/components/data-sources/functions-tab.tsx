"use client"

import { RpcFunction } from "@supadmin/types"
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
  FunctionSquare,
  RefreshCw,
  Trash2,
  CheckCircle,
  AlertCircle,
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
} from "@/components/ui/alert-dialog"

interface FunctionsTabProps {
  searchQuery: string
}

export function FunctionsTab({ searchQuery }: FunctionsTabProps) {
  const { data: functionsData, isLoading, refetch } = useListRpcFunctions()
  const { mutateAsync: verifyFunction, isPending: isVerifying } =
    useVerifyRpcFunction()
  const { mutateAsync: deleteFunction, isPending: isDeleting } =
    useDeleteRpcFunction()

  const [deletingFunction, setDeletingFunction] = useState<string | null>(null)
  const [verifyingFunction, setVerifyingFunction] = useState<string | null>(
    null
  )

  const functions = functionsData?.functions || []
  const filteredFunctions = functions.filter((f: RpcFunction) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleVerifyFunction = async (functionName: string) => {
    setVerifyingFunction(functionName)
    try {
      const result = await verifyFunction({ functionName })

      if (result.exists) {
        toast.success(`Function ${functionName} verified`)
      } else {
        toast.error(`Function ${functionName} not found`)
      }

      await refetch()
    } catch (error) {
      toast.error("Verification failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setVerifyingFunction(null)
    }
  }

  const handleDeleteFunction = async (functionName: string) => {
    try {
      await deleteFunction({ functionName })
      toast.success(`Function ${functionName} deleted`)
      await refetch()
    } catch (error) {
      toast.error("Delete failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setDeletingFunction(null)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <FunctionSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
            <p className="text-muted-foreground">Loading functions...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (functionsData?.error) {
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
                database functions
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
              <CardTitle>Database Functions</CardTitle>
              <CardDescription>
                {filteredFunctions.length} function(s) found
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
          {filteredFunctions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FunctionSquare className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No functions found</h3>
              <p className="text-muted-foreground max-w-md">
                PostgreSQL functions can perform calculations and
                transformations. Create them in your database or through the SQL
                editor.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFunctions.map((func: RpcFunction) => (
                <div
                  key={func.name}
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <FunctionSquare className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <code className="text-sm font-mono font-semibold">
                          {func.name}
                        </code>
                      </div>
                      {func.createdAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Created{" "}
                          {new Date(func.createdAt).toLocaleDateString()}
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

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deletingFunction}
        onOpenChange={() => setDeletingFunction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete function?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the function{" "}
              <code>{deletingFunction}</code> from your database. Panels using
              this function will no longer work.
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
    </>
  )
}
