"use client"

import { Trash2 } from "lucide-react"
import { CredentialsManager } from "../../../../components/settings/credentials-manager"
import { DBPasswordConfig } from "../../../../components/settings/db-password-config"
import { AISettings } from "../../../../components/settings/ai-settings"
import { Button } from "../../../../components/ui/button"
import { useQueryStore } from "../../../../lib/stores/query-store"
import { AuthGuard } from "../../../../lib/middleware/auth-guard"
import { useSchema } from "../../../../hooks/use-schema"

function SettingsContent() {
  const { clearHistory } = useQueryStore()
  const { refetch } = useSchema()

  const handleClearCache = () => {
    // Recharge le schéma pour rafraîchir le cache
    refetch()
    // On pourrait ajouter d'autres actions de nettoyage ici
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-2">Paramètres</h1>
        <p className="text-muted-foreground">
          Gérez votre connexion et vos préférences locales.
        </p>
      </div>

      <section className="space-y-4">
        <CredentialsManager />
      </section>

      <section className="space-y-4 pt-6 border-t">
        <h2 className="text-lg font-semibold">AI Assistant</h2>
        <AISettings />
      </section>

      <section className="space-y-4 pt-6 border-t">
        <h2 className="text-lg font-semibold">Configuration RPC</h2>
        <DBPasswordConfig />
      </section>

      <section className="space-y-4 pt-6 border-t">
        <h2 className="text-lg font-semibold">Données locales</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="p-4 border rounded-lg bg-card space-y-4">
            <div>
              <h3 className="font-medium">Historique SQL</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Effacer l'historique des requêtes SQL exécutées localement.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={clearHistory}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Effacer l'historique
            </Button>
          </div>

          <div className="p-4 border rounded-lg bg-card space-y-4">
            <div>
              <h3 className="font-medium">Cache du schéma</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Forcer le rechargement de la structure de la base de données.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleClearCache}>
              <Trash2 className="w-4 h-4 mr-2" />
              Vider le cache
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <AuthGuard>
      <SettingsContent />
    </AuthGuard>
  )
}
