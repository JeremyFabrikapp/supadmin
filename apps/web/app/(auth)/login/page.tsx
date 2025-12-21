/**
 * Page de connexion au dashboard Supabase
 */

import { ConnectionForm } from "../../../components/connection-form"
import { RecentSessionsList } from "../../../components/recent-sessions-list"

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Supabase Dashboard
          </h1>
          <p className="mt-2 text-gray-600">
            Explorez et gérez votre base de données Supabase
          </p>
        </div>

        {/* Liste des sessions récentes */}
        <RecentSessionsList />

        {/* Séparateur */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-gradient-to-br from-gray-50 to-gray-100 text-gray-500">
              Ou connectez-vous avec de nouveaux identifiants
            </span>
          </div>
        </div>

        {/* Formulaire de connexion */}
        <ConnectionForm />
      </div>
    </div>
  )
}
