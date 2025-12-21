"use client"

/**
 * Formulaire de connexion à Supabase
 */

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@supadmin/ui/button"
import { Input } from "@supadmin/ui/input"
import { Label } from "@supadmin/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@supadmin/ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@supadmin/ui/card"
import { useConnectionStore } from "@supadmin/lib/stores"
import { useConnectionsListStore } from "@supadmin/lib/stores"
import {
  validateSupabaseUrl,
  validateSupabaseKey,
  isServiceRoleKey,
} from "@supadmin/lib/validation"
import type { ConnectionFormData, KeyType } from "@supadmin/types"
import { Trash2 } from "lucide-react"

export function ConnectionForm() {
  const router = useRouter()
  const {
    setCredentials,
    error: storeError,
    isLoading,
    clearError,
  } = useConnectionStore()

  const { connections, addConnection, removeConnection, recordUsage } =
    useConnectionsListStore()

  const [formData, setFormData] = useState<ConnectionFormData>({
    url: "",
    apiKey: "",
    rememberMe: false,
    sessionDuration: "30m", // Par défaut 30 minutes
  })

  const [connectionName, setConnectionName] = useState("")
  const [selectedConnectionId, setSelectedConnectionId] =
    useState<string>("new")

  const [detectedKeyType, setDetectedKeyType] = useState<KeyType | null>(null)

  const [validationErrors, setValidationErrors] = useState<{
    url?: string
    apiKey?: string
    rememberMe?: string
    sessionDuration?: string
  }>({})

  /**
   * Valide les champs du formulaire
   */
  const validateForm = (): boolean => {
    const errors: typeof validationErrors = {}

    const urlValidation = validateSupabaseUrl(formData.url)
    if (!urlValidation.isValid) {
      errors.url = urlValidation.error
    }

    const keyValidation = validateSupabaseKey(formData.apiKey)
    if (!keyValidation.isValid) {
      errors.apiKey = keyValidation.error
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  /**
   * Gère la sélection d'une connexion sauvegardée
   */
  const handleConnectionSelect = (connectionId: string) => {
    setSelectedConnectionId(connectionId)

    if (connectionId === "new") {
      setFormData({
        url: "",
        apiKey: "",
        rememberMe: false,
        sessionDuration: "30m",
      })
      setConnectionName("")
      setDetectedKeyType(null)
      return
    }

    const connection = connections.find(c => c.id === connectionId)
    if (connection) {
      setFormData({
        url: connection.credentials.url,
        apiKey: connection.credentials.apiKey,
        rememberMe: connection.credentials.rememberMe || false,
        sessionDuration: "30m", // On ne stocke pas la durée dans SavedConnection pour l'instant
      })
      setConnectionName(connection.name)

      // Détecter le type de clé
      const keyType = isServiceRoleKey(connection.credentials.apiKey)
        ? "service_role"
        : "anon"
      setDetectedKeyType(keyType)
    }
  }

  /**
   * Gère la suppression d'une connexion
   */
  const handleDeleteConnection = (
    e: React.MouseEvent,
    connectionId: string
  ) => {
    e.preventDefault()
    e.stopPropagation()
    if (confirm("Êtes-vous sûr de vouloir supprimer cette connexion ?")) {
      removeConnection(connectionId)
      if (selectedConnectionId === connectionId) {
        handleConnectionSelect("new")
      }
    }
  }

  /**
   * Gère la soumission du formulaire
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    if (!validateForm()) {
      return
    }

    try {
      // Conversion de la durée en millisecondes
      let durationMs = 30 * 60 * 1000 // Par défaut 30m

      switch (formData.sessionDuration) {
        case "30m":
          durationMs = 30 * 60 * 1000
          break
        case "1d":
          durationMs = 24 * 60 * 60 * 1000
          break
        case "1w":
          durationMs = 7 * 24 * 60 * 60 * 1000
          break
        case "30d":
          durationMs = 30 * 24 * 60 * 60 * 1000
          break
      }

      const credentials = {
        url: formData.url.trim(),
        apiKey: formData.apiKey.trim(),
        rememberMe: formData.rememberMe,
        sessionDuration: durationMs,
      }

      await setCredentials(credentials)

      // Sauvegarder la connexion si on a donné un nom
      if (connectionName.trim()) {
        if (selectedConnectionId === "new") {
          addConnection(connectionName.trim(), credentials)
        } else {
          // Mise à jour de l'utilisation
          recordUsage(selectedConnectionId)
        }
      }

      // Si la connexion réussit, rediriger vers le dashboard
      router.push("/dashboard")
    } catch (error) {
      // L'erreur est gérée par le store
      console.error("Erreur de connexion:", error)
    }
  }

  /**
   * Gère le changement de valeur des champs
   */
  const handleChange = (field: keyof ConnectionFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))

    // Si on modifie les champs manuellement alors qu'une connexion est sélectionnée,
    // on passe en mode "Nouvelle connexion" si les valeurs diffèrent trop (optionnel)
    // Pour l'instant on garde la sélection active mais on modifie les valeurs.

    // Détecter le type de clé API si le champ modifié est apiKey
    if (field === "apiKey" && value.trim()) {
      const keyType = isServiceRoleKey(value) ? "service_role" : "anon"
      setDetectedKeyType(keyType)
    } else if (field === "apiKey" && !value.trim()) {
      setDetectedKeyType(null)
    }

    // Efface l'erreur de validation pour ce champ
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: undefined,
      }))
    }

    // Efface l'erreur du store
    if (storeError) {
      clearError()
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Connexion à Supabase</CardTitle>
        <CardDescription>
          Entrez vos credentials Supabase pour accéder au dashboard
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Sélection de connexion sauvegardée */}
          {connections.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="savedConnection">Connexions sauvegardées</Label>
              <Select
                value={selectedConnectionId}
                onValueChange={handleConnectionSelect}
              >
                <SelectTrigger id="savedConnection">
                  <SelectValue placeholder="Choisir une connexion..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">-- Nouvelle connexion --</SelectItem>
                  {connections.map(connection => (
                    <SelectItem key={connection.id} value={connection.id}>
                      {connection.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Bouton de suppression pour la connexion sélectionnée */}
              {selectedConnectionId !== "new" && (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-700 h-6 px-2 text-xs"
                    onClick={e =>
                      handleDeleteConnection(e, selectedConnectionId)
                    }
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Supprimer cette connexion
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Nom de la connexion (pour sauvegarde) */}
          <div className="space-y-2">
            <Label htmlFor="connectionName">
              Nom de la connexion (optionnel)
            </Label>
            <Input
              id="connectionName"
              placeholder="Ex: Projet Production"
              value={connectionName}
              onChange={e => setConnectionName(e.target.value)}
              disabled={isLoading}
            />
            <p className="text-[10px] text-muted-foreground">
              Donnez un nom pour sauvegarder cette configuration dans votre
              liste.
            </p>
          </div>

          {/* URL Supabase */}
          <div className="space-y-2">
            <Label htmlFor="url">URL du projet Supabase</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://xxxxx.supabase.co"
              value={formData.url}
              onChange={e => handleChange("url", e.target.value)}
              disabled={isLoading}
              className={validationErrors.url ? "border-red-500" : ""}
              autoComplete="off"
              autoFocus
            />
            {validationErrors.url && (
              <p className="text-sm text-red-500">{validationErrors.url}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Format: https://{"<project-ref>"}.supabase.co
            </p>
          </div>

          {/* Clé API Supabase */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="apiKey">Clé API Supabase</Label>
              {detectedKeyType && (
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    detectedKeyType === "service_role"
                      ? "bg-red-100 text-red-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {detectedKeyType === "service_role"
                    ? "🔑 Service Role"
                    : "🔓 Anon Key"}
                </span>
              )}
            </div>
            <Input
              id="apiKey"
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={formData.apiKey}
              onChange={e => handleChange("apiKey", e.target.value)}
              disabled={isLoading}
              className={validationErrors.apiKey ? "border-red-500" : ""}
              autoComplete="off"
            />
            {validationErrors.apiKey && (
              <p className="text-sm text-red-500">{validationErrors.apiKey}</p>
            )}
            {detectedKeyType === "service_role" && (
              <div className="p-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md">
                ⚠️ <strong>Mode Admin (Local uniquement)</strong> - Accès
                complet sans RLS. N'utilisez jamais cette clé en production.
              </div>
            )}
            {detectedKeyType === "anon" && (
              <p className="text-xs text-muted-foreground">
                Mode Anon Key détecté. Vous pourrez vous authentifier après la
                connexion pour accéder aux données protégées.
              </p>
            )}
            {!detectedKeyType && (
              <p className="text-xs text-muted-foreground">
                Clé disponible dans Settings → API de votre projet Supabase
              </p>
            )}
          </div>

          {/* Remember Me & Durée de session */}
          <div className="space-y-4 pt-2 border-t">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <input
                  id="rememberMe"
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={e =>
                    setFormData(prev => ({
                      ...prev,
                      rememberMe: e.target.checked,
                    }))
                  }
                  disabled={isLoading}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-2 focus:ring-primary"
                />
                <Label
                  htmlFor="rememberMe"
                  className="text-sm font-normal cursor-pointer select-none"
                >
                  Se souvenir de moi
                </Label>
              </div>
            </div>

            {formData.rememberMe && (
              <div className="space-y-2 pl-6 animate-in fade-in slide-in-from-top-2 duration-200">
                <Label
                  htmlFor="sessionDuration"
                  className="text-xs text-muted-foreground"
                >
                  Durée de la session
                </Label>
                <Select
                  value={formData.sessionDuration}
                  onValueChange={value =>
                    setFormData(prev => ({ ...prev, sessionDuration: value }))
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger id="sessionDuration" className="h-8 text-sm">
                    <SelectValue placeholder="Choisir une durée" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30m">30 minutes</SelectItem>
                    <SelectItem value="1d">1 jour</SelectItem>
                    <SelectItem value="1w">1 semaine</SelectItem>
                    <SelectItem value="30d">30 jours</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground">
                  Vos identifiants seront conservés pendant cette durée.
                </p>
              </div>
            )}
          </div>

          {/* Erreur de connexion */}
          {storeError && (
            <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md">
              {storeError}
            </div>
          )}

          {/* Bouton de soumission */}
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !formData.url || !formData.apiKey}
          >
            {isLoading ? "Connexion en cours..." : "Se connecter"}
          </Button>

          {/* Aide */}
          <div className="pt-4 text-xs text-muted-foreground space-y-2">
            <p className="font-medium">Comment trouver vos credentials ?</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Connectez-vous à votre projet Supabase</li>
              <li>Allez dans Settings → API</li>
              <li>
                Copiez l'URL du projet et votre clé API (anon ou service_role)
              </li>
            </ol>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
