"use client"

import { useState } from "react"
import { Eye, EyeOff, LogOut, RefreshCcw, Save } from "lucide-react"
import { useConnectionStore } from "../../lib/stores/connection-store"
import { Button } from "../ui/button"
import {
  isServiceRoleKey,
  validateSupabaseKey,
  validateSupabaseUrl,
} from "../../lib/utils/validators"
import { SecurityWarning } from "../security/security-warning"

export function CredentialsManager() {
  const { credentials, disconnect, setCredentials, isLoading, error } =
    useConnectionStore()
  const [showKey, setShowKey] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const [formData, setFormData] = useState({
    url: credentials?.url || "",
    apiKey: credentials?.apiKey || "",
    rememberMe: credentials?.rememberMe || false,
  })

  if (!credentials && !isEditing) {
    return (
      <div className="text-center p-4">
        <p>Aucune connexion active.</p>
      </div>
    )
  }

  const handleSave = async () => {
    if (!formData.url || !formData.apiKey) return
    await setCredentials({
      url: formData.url,
      apiKey: formData.apiKey,
      rememberMe: formData.rememberMe,
    })
    setIsEditing(false)
  }

  const isServiceRole = credentials
    ? isServiceRoleKey(credentials.apiKey)
    : false
  const isHttp = credentials ? credentials.url.startsWith("http:") : false

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Gestion des Credentials</h2>
        <div className="flex gap-2">
          {!isEditing && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                Modifier
              </Button>
              <Button variant="destructive" size="sm" onClick={disconnect}>
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Avertissements de sécurité */}
      <div className="space-y-2">
        {isServiceRole && <SecurityWarning type="service-role" />}
        {isHttp && <SecurityWarning type="http" />}
      </div>

      <div className="space-y-4 border p-4 rounded-lg bg-card">
        <div className="space-y-2">
          <label className="text-sm font-medium">Project URL</label>
          {isEditing ? (
            <input
              type="text"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              value={formData.url}
              onChange={e => setFormData({ ...formData, url: e.target.value })}
            />
          ) : (
            <div className="p-2 bg-muted rounded text-sm font-mono break-all">
              {credentials?.url}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">API Key</label>
          <div className="relative">
            {isEditing ? (
              <input
                type={showKey ? "text" : "password"}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pr-10"
                value={formData.apiKey}
                onChange={e =>
                  setFormData({ ...formData, apiKey: e.target.value })
                }
              />
            ) : (
              <div className="p-2 bg-muted rounded text-sm font-mono break-all pr-10">
                {showKey
                  ? credentials?.apiKey
                  : "••••••••••••••••••••••••••••••••"}
              </div>
            )}
            <button
              type="button"
              className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
              onClick={() => setShowKey(!showKey)}
            >
              {showKey ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {isEditing && (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="rememberMe"
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              checked={formData.rememberMe}
              onChange={e =>
                setFormData({ ...formData, rememberMe: e.target.checked })
              }
            />
            <label
              htmlFor="rememberMe"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Se souvenir de moi
            </label>
          </div>
        )}
      </div>

      {isEditing && (
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={() => setIsEditing(false)}
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? (
              <>
                <RefreshCcw className="w-4 h-4 mr-2 animate-spin" />
                Connexion...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Sauvegarder
              </>
            )}
          </Button>
        </div>
      )}

      {error && (
        <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md border border-red-200">
          {error}
        </div>
      )}
    </div>
  )
}
