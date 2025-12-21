"use client"

import { useState } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  AlertCircle,
  Database,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { PanelStatusBadge } from "@/components/panels/panel-status-badge"
import {
  useListRpcFunctions,
  useVerifyRpcFunction,
  useDeleteRpcFunction,
  useCreateRpcFunction,
} from "@/hooks/use-rpc-functions"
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

export default function RpcSettingsPage() {
  const { data: rpcFunctionsData, isLoading, refetch } = useListRpcFunctions()
  const { mutateAsync: verifyFunction, isPending: isVerifying } =
    useVerifyRpcFunction()
  const { mutateAsync: deleteFunction, isPending: isDeleting } =
    useDeleteRpcFunction()
  const { mutateAsync: createFunction, isPending: isCreating } =
    useCreateRpcFunction()

  const [deletingFunction, setDeletingFunction] = useState<string | null>(null)
  const [verifyingFunction, setVerifyingFunction] = useState<string | null>(
    null
  )

  const rpcFunctions = rpcFunctionsData?.functions || []

  /**
   * Vérifie l'existence d'une fonction RPC
   */
  const handleVerifyFunction = async (functionName: string) => {
    setVerifyingFunction(functionName)
    try {
      const result = await verifyFunction({ functionName })

      if (result.exists) {
        toast.success(`Fonction ${functionName} vérifiée`, {
          description: "La fonction existe et est accessible",
        })
      } else {
        toast.error(`Fonction ${functionName} introuvable`, {
          description: "La fonction n'existe pas dans la base de données",
        })
      }

      await refetch()
    } catch (error) {
      toast.error("Erreur lors de la vérification", {
        description: error instanceof Error ? error.message : "Erreur inconnue",
      })
    } finally {
      setVerifyingFunction(null)
    }
  }

  /**
   * Supprime une fonction RPC
   */
  const handleDeleteFunction = async (functionName: string) => {
    try {
      await deleteFunction({ functionName })
      toast.success(`Fonction ${functionName} supprimée`)
      await refetch()
    } catch (error) {
      toast.error("Erreur lors de la suppression", {
        description: error instanceof Error ? error.message : "Erreur inconnue",
      })
    } finally {
      setDeletingFunction(null)
    }
  }

  /**
   * Recréer une fonction RPC (pour les fonctions outdated)
   */
  const handleRecreateFunction = async (functionName: string) => {
    toast.info("Fonctionnalité de recréation à implémenter", {
      description:
        "Cette fonctionnalité nécessite les métadonnées du panel associé",
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">
            Chargement des fonctions RPC...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="rounded-lg border bg-card p-6">
        <h1 className="text-2xl font-bold mb-2">Fonctions RPC</h1>
        <p className="text-muted-foreground">
          Gérez les fonctions PostgreSQL utilisées par vos panels complexes
          (agrégations, GROUP BY, etc.)
        </p>
      </div>

      {/* Warning si aucune connexion */}
      {rpcFunctionsData?.error && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-amber-900">
                  Connexion non configurée
                </p>
                <p className="text-sm text-amber-700">
                  Configurez vos credentials Supabase dans Settings pour accéder
                  aux fonctions RPC
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Liste des fonctions RPC */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Fonctions détectées</CardTitle>
              <CardDescription>
                {rpcFunctions.length} fonction(s) RPC trouvée(s)
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Actualiser
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {rpcFunctions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Database className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                Aucune fonction RPC
              </h3>
              <p className="text-muted-foreground max-w-md">
                Les fonctions RPC seront créées automatiquement lorsque vous
                créerez des panels avec des requêtes complexes (agrégations,
                GROUP BY, etc.)
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {rpcFunctions.map(func => (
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
                          Créée le{" "}
                          {new Date(func.createdAt).toLocaleDateString(
                            "fr-FR",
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
                          Vérification...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Tester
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
                      Supprimer
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Informations supplémentaires */}
      <Card>
        <CardHeader>
          <CardTitle>À propos des fonctions RPC</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Quand sont-elles créées ?</h3>
            <p className="text-sm text-muted-foreground">
              Les fonctions RPC sont créées automatiquement lorsque vous créez
              un panel avec une requête contenant des agrégations (COUNT, SUM,
              AVG, etc.) ou des GROUP BY. L'API REST de Supabase ne supportant
              pas ces opérations, une fonction PostgreSQL est nécessaire.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Comment les gérer ?</h3>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>
                Utilisez "Tester" pour vérifier qu'une fonction existe et est
                accessible
              </li>
              <li>Utilisez "Supprimer" pour retirer une fonction inutilisée</li>
              <li>
                Les fonctions sont nommées automatiquement:{" "}
                <code className="text-xs">supadmin_panel_[panel-id]</code>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Sécurité</h3>
            <p className="text-sm text-muted-foreground">
              Toutes les fonctions RPC sont créées avec{" "}
              <code className="text-xs">SECURITY DEFINER</code> et limitées au
              rôle <code className="text-xs">authenticated</code>. Elles
              s'exécutent dans le contexte de sécurité de votre base de données.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de confirmation de suppression */}
      <AlertDialog
        open={!!deletingFunction}
        onOpenChange={() => setDeletingFunction(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer la fonction RPC ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera définitivement la fonction{" "}
              <code>{deletingFunction}</code> de votre base de données. Les
              panels utilisant cette fonction ne pourront plus afficher de
              données.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deletingFunction && handleDeleteFunction(deletingFunction)
              }
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
