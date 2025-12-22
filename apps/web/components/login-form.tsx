"use client"

/**
 * Login form for Supabase authentication (anon key mode)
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
   * Validates form fields
   */
  const validateForm = (): boolean => {
    const errors: typeof validationErrors = {}

    if (!formData.email || !formData.email.trim()) {
      errors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Invalid email format"
    }

    if (!formData.password || !formData.password.trim()) {
      errors.password = "Password is required"
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  /**
   * Handles form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    if (!validateForm()) {
      return
    }

    try {
      await login(formData.email.trim(), formData.password)

      // If login succeeds and there is a callback, call it
      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      // Error is handled by the store
      console.error("Authentication error:", error)
    }
  }

  /**
   * Handles field value changes
   */
  const handleChange = (field: keyof LoginFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))

    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: undefined,
      }))
    }

    // Clear store error
    if (storeError) {
      clearError()
    }
  }

  /**
   * Handles logout
   */
  const handleLogout = () => {
    logout()
    setFormData({ email: "", password: "" })
  }

  // If already authenticated, show user info
  if (isAuthenticated && authCredentials?.email) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Authenticated</CardTitle>
          <CardDescription>You are logged in with RLS enabled</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-700">
              ✓ Logged in as <strong>{authCredentials.email}</strong>
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="w-full">
            Log out (keep DB connection)
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Supabase Authentication</CardTitle>
        <CardDescription>
          Log in to access data protected by RLS
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* New Supabase Key System Notice */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-xs text-blue-800">
          <p className="font-semibold mb-1">ℹ️ New Supabase API Keys</p>
          <p>
            New projects use <code className="bg-blue-100 px-1 rounded">sb_secret_*</code> keys
            that only work server-side. SupAdmin's UI makes client-side REST API calls, which
            currently don't work with these keys.
          </p>
          <p className="mt-2">
            <strong>Solutions:</strong> Use legacy JWT keys, or provide JWT Secret when connecting,
            or use <code className="bg-blue-100 px-1 rounded">sb_publishable_*</code> key (limited access).
          </p>
          <p className="mt-2 text-blue-600">
            🚧 <strong>Server-side proxy in progress</strong> - Full support coming soon
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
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
            <Label htmlFor="password">Password</Label>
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

          {/* Authentication error */}
          {storeError && (
            <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md">
              {storeError}
            </div>
          )}

          {/* Submit button */}
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !formData.email || !formData.password}
          >
            {isLoading ? "Logging in..." : "Log in"}
          </Button>

          {/* Info */}
          <div className="pt-4 text-xs text-muted-foreground border-t">
            <p className="mb-2">
              <strong>Anon Key Mode:</strong> Authentication allows access to
              data protected by RLS (Row Level Security) policies.
            </p>
            <p>
              Without authentication, you can only see public data.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
