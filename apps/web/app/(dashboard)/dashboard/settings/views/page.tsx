"use client"

import { useState } from "react"
import type { View } from "@supadmin/types"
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
} from "@/components/ui/alert-dialog"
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
   * Vérifie l'existence d'une vue
   */
  const handleVerifyView = async (viewName: string) => {
    setVerifyingView(viewName)
    try {
      const result = await verifyView({ viewName })

      if (result.exists) {
        toast.success(`Vue ${viewName} vérifiée`, {
          description: "La vue existe et est accessible",
        })
      } else {
        toast.error(`Vue ${viewName} introuvable`, {
          description: "La vue n'existe pas dans la base de données",
        })
      }

      await refetch()
    } catch (error) {
      toast.error("Erreur lors de la vérification", {
        description: error instanceof Error ? error.message : "Erreur inconnue",
      })
    } finally {
      setVerifyingView(null)
    }
  }

  /**
   * Supprime une vue
   */
  const handleDeleteView = async (viewName: string) => {
    try {
      await deleteView({ viewName })
      toast.success(`Vue ${viewName} supprimée`)
      await refetch()
    } catch (error) {
      toast.error("Erreur lors de la suppression", {
        description: error instanceof Error ? error.message : "Erreur inconnue",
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
          <p className="text-muted-foreground">Chargement des vues...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="rounded-lg border bg-card p-6">
        <h1 className="text-2xl font-bold mb-2">Vues SQL</h1>
        <p className="text-muted-foreground">
          Gérez les vues PostgreSQL pour simplifier l'accès aux données
          complexes
        </p>
      </div>

      {/* Warning si aucune connexion */}
      {viewsData?.error && (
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
                  aux vues SQL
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
          Charger des vues de démo
        </Button>
      </div>

      {/* Liste des vues */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Vues détectées</CardTitle>
              <CardDescription>
                {views.length} vue(s) SQL trouvée(s)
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
          {views.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Eye className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucune vue SQL</h3>
              <p className="text-muted-foreground max-w-md">
                Les vues SQL permettent de simplifier l'accès aux données
                complexes. Cliquez sur "Charger des vues de démo" pour
                commencer.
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
                          Créée le{" "}
                          {new Date(view.createdAt).toLocaleDateString(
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
                      onClick={() => handleVerifyView(view.name)}
                      disabled={isVerifying || verifyingView === view.name}
                    >
                      {verifyingView === view.name ? (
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
                      onClick={() => setDeletingView(view.name)}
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
          <CardTitle>À propos des vues SQL</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Qu'est-ce qu'une vue ?</h3>
            <p className="text-sm text-muted-foreground">
              Une vue SQL est une requête stockée qui agit comme une table
              virtuelle. Elle permet de simplifier l'accès aux données en
              encapsulant des jointures et calculs complexes, rendant les
              requêtes plus simples et réutilisables.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Avantages des vues</h3>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>
                Simplifient les requêtes complexes avec jointures multiples
              </li>
              <li>Fournissent une couche d'abstraction sur le schéma</li>
              <li>Permettent de centraliser la logique métier</li>
              <li>Fonctionnent parfaitement avec l'API REST de Supabase</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Exemples d'utilisation</h3>
            <p className="text-sm text-muted-foreground">
              Les vues de démo incluent des exemples comme des statistiques
              utilisateurs enrichies, des métriques de revenus agrégées, et des
              tableaux de bord pré-calculés.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de confirmation de suppression */}
      <AlertDialog
        open={!!deletingView}
        onOpenChange={() => setDeletingView(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer la vue SQL ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera définitivement la vue{" "}
              <code>{deletingView}</code> de votre base de données. Les panels
              utilisant cette vue ne pourront plus afficher de données.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingView && handleDeleteView(deletingView)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de chargement des vues de démo */}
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
