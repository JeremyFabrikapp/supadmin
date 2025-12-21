"use client"

import { useState } from "react"
import { Eye, EyeOff, Save, AlertCircle } from "lucide-react"
import { useConnectionStore } from "../../lib/stores/connection-store"
import { Button } from "../ui/button"

/**
 * Composant pour configurer le mot de passe PostgreSQL
 * Nécessaire pour les fonctions RPC qui nécessitent une connexion PostgreSQL directe
 */
export function DBPasswordConfig() {
  const { credentials, setCredentials } = useConnectionStore()
  const [showPassword, setShowPassword] = useState(false)
  const [showConnectionString, setShowConnectionString] = useState(false)
  const [password, setPassword] = useState(credentials?.dbPassword || "")
  const [connectionString, setConnectionString] = useState(
    credentials?.dbConnectionString || ""
  )
  const [useConnectionString, setUseConnectionString] = useState(
    !!credentials?.dbConnectionString
  )
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  if (!credentials) {
    return null
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await setCredentials({
        ...credentials,
        // Préserver l'ancienne valeur si on n'est pas en mode password
        // Sauvegarder la nouvelle valeur ou undefined si le champ est vide
        dbPassword: useConnectionString
          ? credentials.dbPassword // Préserver l'ancienne valeur
          : password || undefined, // Nouvelle valeur ou undefined si vide
        // Préserver l'ancienne valeur si on n'est pas en mode connectionString
        // Sauvegarder la nouvelle valeur ou undefined si le champ est vide
        dbConnectionString: useConnectionString
          ? connectionString || undefined // Nouvelle valeur ou undefined si vide
          : credentials.dbConnectionString, // Préserver l'ancienne valeur
      })
      setIsEditing(false)
    } catch (error) {
      console.error("Erreur sauvegarde configuration:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const hasPassword = !!credentials.dbPassword
  const hasConnectionString = !!credentials.dbConnectionString
  const hasConfig = hasPassword || hasConnectionString

  return (
    <div className="space-y-4 border p-4 rounded-lg bg-card">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h3 className="font-medium">Configuration PostgreSQL</h3>
          <p className="text-sm text-muted-foreground">
            Requise pour créer des fonctions RPC pour les panels complexes
          </p>
        </div>
        {!isEditing && hasConfig && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
          >
            Modifier
          </Button>
        )}
      </div>

      {!hasConfig && !isEditing && (
        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-md">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800">
            Configurez la connexion PostgreSQL pour activer les fonctions RPC
          </p>
        </div>
      )}

      {(isEditing || !hasConfig) && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <input
              id="useConnectionString"
              type="checkbox"
              checked={useConnectionString}
              onChange={e => setUseConnectionString(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-2 focus:ring-primary"
            />
            <label
              htmlFor="useConnectionString"
              className="text-sm font-medium cursor-pointer select-none"
            >
              Utiliser une chaîne de connexion complète
            </label>
          </div>

          {useConnectionString ? (
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Chaîne de connexion PostgreSQL
              </label>
              <div className="relative">
                <input
                  type={showConnectionString ? "text" : "password"}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pr-10"
                  placeholder="postgresql://user:password@host:5432/database"
                  value={connectionString}
                  onChange={e => setConnectionString(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowConnectionString(!showConnectionString)}
                >
                  {showConnectionString ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Format: postgresql://user:password@host:port/database
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Mot de passe PostgreSQL
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pr-10"
                  placeholder="Entrez le mot de passe PostgreSQL"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Le mot de passe PostgreSQL est différent de votre clé API
                Supabase. Il est utilisé uniquement pour la création de
                fonctions RPC.
              </p>
            </div>
          )}

          <div className="flex gap-2 justify-end">
            {hasConfig && (
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditing(false)
                  setPassword(credentials.dbPassword || "")
                  setConnectionString(credentials.dbConnectionString || "")
                  setUseConnectionString(!!credentials.dbConnectionString)
                }}
                disabled={isSaving}
              >
                Annuler
              </Button>
            )}
            <Button
              onClick={handleSave}
              disabled={
                isSaving ||
                (useConnectionString ? !connectionString : !password)
              }
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? "Sauvegarde..." : "Sauvegarder"}
            </Button>
          </div>
        </div>
      )}

      {hasConfig && !isEditing && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <p className="text-sm text-green-800">
            {hasConnectionString
              ? "Chaîne de connexion configurée - Fonctions RPC activées"
              : "Mot de passe configuré - Fonctions RPC activées"}
          </p>
        </div>
      )}
    </div>
  )
}
