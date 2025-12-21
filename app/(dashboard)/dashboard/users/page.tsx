"use client"

/**
 * Page de gestion des utilisateurs Supabase
 * Utilise l'Admin API pour lister et gérer les utilisateurs
 */

import { useUsers } from "../../../../hooks/use-users"
import { Button } from "../../../../components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../../components/ui/card"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../../../../components/ui/sheet"
import {
  Shield,
  Mail,
  Calendar,
  RefreshCw,
  AlertCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { useState } from "react"
import { SupabaseUser } from "../../../../hooks/use-users"

export default function UsersPage() {
  const {
    users,
    total,
    isLoading,
    error,
    refetch,
    hasPermission,
    page,
    setPage,
    perPage,
  } = useUsers()
  const [selectedUser, setSelectedUser] = useState<SupabaseUser | null>(null)

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "Jamais"
    return new Date(dateString).toLocaleString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const totalPages = Math.ceil(total / perPage)

  if (!hasPermission) {
    return (
      <div className="h-full p-6">
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <CardTitle className="text-yellow-900">Accès restreint</CardTitle>
            </div>
            <CardDescription className="text-yellow-800">
              Cette fonctionnalité nécessite une clé{" "}
              <code className="bg-yellow-100 px-1 py-0.5 rounded">
                service_role
              </code>
              . Vous êtes actuellement connecté avec une clé{" "}
              <code className="bg-yellow-100 px-1 py-0.5 rounded">anon</code>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-yellow-700">
              Pour accéder à la gestion des utilisateurs, veuillez vous
              reconnecter avec une clé service_role depuis la page de connexion.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-full p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Utilisateurs</h1>
          <p className="text-muted-foreground mt-1">
            Gestion des utilisateurs Supabase Authentication
          </p>
        </div>
        <Button onClick={refetch} disabled={isLoading} variant="outline">
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
          />
          Actualiser
        </Button>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Erreur</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Liste des utilisateurs ({total})
          </CardTitle>
          <CardDescription>
            Tous les utilisateurs enregistrés dans Supabase Auth
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p className="text-gray-600">Chargement des utilisateurs...</p>
              </div>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Aucun utilisateur trouvé</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-medium w-10"></th>
                      <th className="text-left p-3 font-medium">ID</th>
                      <th className="text-left p-3 font-medium">Email</th>
                      <th className="text-left p-3 font-medium">Téléphone</th>
                      <th className="text-left p-3 font-medium">Créé le</th>
                      <th className="text-left p-3 font-medium">
                        Dernière connexion
                      </th>
                      <th className="text-left p-3 font-medium">
                        Email confirmé
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr
                        key={user.id}
                        className="border-b hover:bg-accent/50 transition-colors"
                      >
                        <td className="p-3">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-500 hover:text-gray-700"
                            onClick={() => setSelectedUser(user)}
                            title="Voir les détails"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </td>
                        <td className="p-3">
                          <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                            {user.id.substring(0, 8)}...
                          </code>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{user.email || "-"}</span>
                          </div>
                        </td>
                        <td className="p-3 text-sm">{user.phone || "-"}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">
                              {formatDate(user.created_at)}
                            </span>
                          </div>
                        </td>
                        <td className="p-3 text-sm">
                          {formatDate(user.last_sign_in_at)}
                        </td>
                        <td className="p-3">
                          {user.email_confirmed_at ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              ✓ Confirmé
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              En attente
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between pt-4 border-t mt-4">
                <div className="text-sm text-muted-foreground">
                  Page {page} sur {Math.max(1, totalPages)}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1 || isLoading}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page >= totalPages || isLoading}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Sheet
        open={!!selectedUser}
        onOpenChange={open => !open && setSelectedUser(null)}
      >
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader className="pb-4 border-b">
            <SheetTitle>Détails utilisateur</SheetTitle>
            <SheetDescription>
              Informations complètes sur l'utilisateur
            </SheetDescription>
          </SheetHeader>
          {selectedUser && (
            <div className="py-4 space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  ID
                </label>
                <div className="text-sm font-mono bg-muted p-2 rounded mt-1 break-all">
                  {selectedUser.id}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Email
                </label>
                <div className="text-sm mt-1">{selectedUser.email || "-"}</div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Téléphone
                </label>
                <div className="text-sm mt-1">{selectedUser.phone || "-"}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Créé le
                  </label>
                  <div className="text-sm mt-1">
                    {formatDate(selectedUser.created_at)}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Dernière connexion
                  </label>
                  <div className="text-sm mt-1">
                    {formatDate(selectedUser.last_sign_in_at)}
                  </div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Métadonnées utilisateur
                </label>
                <pre className="text-xs bg-muted p-2 rounded mt-1 overflow-auto max-h-40">
                  {JSON.stringify(selectedUser.user_metadata, null, 2)}
                </pre>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Métadonnées application
                </label>
                <pre className="text-xs bg-muted p-2 rounded mt-1 overflow-auto max-h-40">
                  {JSON.stringify(selectedUser.app_metadata, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
