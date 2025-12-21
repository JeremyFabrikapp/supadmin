"use client"

/**
 * Formulaire de login pour l'authentification Supabase (mode anon key)
 */

import { useState } from "react"
import { Button } from "@supadmin/ui/button"
import { Input } from "@supadmin/ui/input"
import { Label } from "@supadmin/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@supadmin/ui/card"
import { useConnectionStore } from "@supadmin/lib/stores"
import type { LoginFormData } from "@supadmin/types"

interface LoginFormProps {
  onSuccess?: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const {
    login,
    logout,
    isLoading,
    error: storeError,
    clearError,
    isAuthenticated,
    authCredentials,
  } = useConnectionStore()

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  })

  const [validationErrors, setValidationErrors] = useState<{
    email?: string
    password?: string
  }>({})

  /**
   * Valide les champs du formulaire
   */
  const validateForm = (): boolean => {
    const errors: typeof validationErrors = {}

    if (!formData.email || !formData.email.trim()) {
      errors.email = "L'email est requis"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Format d'email invalide"
    }

    if (!formData.password || !formData.password.trim()) {
      errors.password = "Le mot de passe est requis"
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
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
      await login(formData.email.trim(), formData.password)

      // Si la connexion réussit et qu'il y a un callback, l'appeler
      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      // L'erreur est gérée par le store
      console.error("Erreur d'authentification:", error)
    }
  }

  /**
   * Gère le changement de valeur des champs
   */
  const handleChange = (field: keyof LoginFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))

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

  /**
   * Gère la déconnexion
   */
  const handleLogout = () => {
    logout()
    setFormData({ email: "", password: "" })
  }

  // Si déjà authentifié, afficher les infos de l'utilisateur
  if (isAuthenticated && authCredentials?.email) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Authentifié</CardTitle>
          <CardDescription>Vous êtes connecté avec RLS activé</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-700">
              ✓ Connecté en tant que <strong>{authCredentials.email}</strong>
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="w-full">
            Se déconnecter (garder la connexion DB)
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Authentification Supabase</CardTitle>
        <CardDescription>
          Connectez-vous pour accéder aux données protégées par RLS
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="votre@email.com"
              value={formData.email}
              onChange={e => handleChange("email", e.target.value)}
              disabled={isLoading}
              className={validationErrors.email ? "border-red-500" : ""}
              autoComplete="email"
              autoFocus
            />
            {validationErrors.email && (
              <p className="text-sm text-red-500">{validationErrors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={e => handleChange("password", e.target.value)}
              disabled={isLoading}
              className={validationErrors.password ? "border-red-500" : ""}
              autoComplete="current-password"
            />
            {validationErrors.password && (
              <p className="text-sm text-red-500">
                {validationErrors.password}
              </p>
            )}
          </div>

          {/* Erreur d'authentification */}
          {storeError && (
            <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md">
              {storeError}
            </div>
          )}

          {/* Bouton de soumission */}
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !formData.email || !formData.password}
          >
            {isLoading ? "Connexion en cours..." : "Se connecter"}
          </Button>

          {/* Info */}
          <div className="pt-4 text-xs text-muted-foreground border-t">
            <p className="mb-2">
              <strong>Mode Anon Key :</strong> L'authentification permet
              d'accéder aux données protégées par les politiques RLS (Row Level
              Security).
            </p>
            <p>
              Sans authentification, vous pouvez uniquement voir les données
              publiques.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
