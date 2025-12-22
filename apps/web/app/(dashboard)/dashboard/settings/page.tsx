"use client"

import { Trash2 } from "lucide-react"
import { CredentialsManager } from "../../../../components/settings/credentials-manager"
import { DBPasswordConfig } from "../../../../components/settings/db-password-config"
import { AISettings } from "../../../../components/settings/ai-settings"
import { Button } from "@supadmin/ui/button"
import { useQueryStore } from "@supadmin/lib/stores"
import { AuthGuard } from "@supadmin/lib/middleware"
import { useSchema } from "@supadmin/hooks/database"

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
        <h1 className="text-2xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Manage your connection and local preferences.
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
        <h2 className="text-lg font-semibold">RPC Configuration</h2>
        <DBPasswordConfig />
      </section>

      <section className="space-y-4 pt-6 border-t">
        <h2 className="text-lg font-semibold">Local Data</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="p-4 border rounded-lg bg-card space-y-4">
            <div>
              <h3 className="font-medium">SQL History</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Clear the history of SQL queries executed locally.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={clearHistory}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear history
            </Button>
          </div>

          <div className="p-4 border rounded-lg bg-card space-y-4">
            <div>
              <h3 className="font-medium">Schema Cache</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Force reload of the database structure.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleClearCache}>
              <Trash2 className="w-4 h-4 mr-2" />
              Clear cache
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
