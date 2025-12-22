"use client"

/**
 * Supabase connection form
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
    sessionDuration: "30m", // Default 30 minutes
    jwtSecret: "",
  })

  const [connectionName, setConnectionName] = useState("")
  const [selectedConnectionId, setSelectedConnectionId] =
    useState<string>("new")

  const [detectedKeyType, setDetectedKeyType] = useState<KeyType | null>(null)
  const [isSecretKey, setIsSecretKey] = useState(false)

  const [validationErrors, setValidationErrors] = useState<{
    url?: string
    apiKey?: string
    rememberMe?: string
    sessionDuration?: string
    jwtSecret?: string
  }>({})

  /**
   * Validates form fields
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
   * Handles selection of a saved connection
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
        sessionDuration: "30m", // We don't store duration in SavedConnection for now
      })
      setConnectionName(connection.name)

      // Detect key type
      const keyType = isServiceRoleKey(connection.credentials.apiKey)
        ? "service_role"
        : "anon"
      setDetectedKeyType(keyType)
    }
  }

  /**
   * Handles deletion of a connection
   */
  const handleDeleteConnection = (
    e: React.MouseEvent,
    connectionId: string
  ) => {
    e.preventDefault()
    e.stopPropagation()
    if (confirm("Are you sure you want to delete this connection?")) {
      removeConnection(connectionId)
      if (selectedConnectionId === connectionId) {
        handleConnectionSelect("new")
      }
    }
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
      // Duration conversion in milliseconds
      let durationMs = 30 * 60 * 1000 // Default 30m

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
        jwtSecret: formData.jwtSecret?.trim() || undefined,
      }

      await setCredentials(credentials)

      // Save connection if a name was given
      if (connectionName.trim()) {
        if (selectedConnectionId === "new") {
          addConnection(connectionName.trim(), credentials)
        } else {
          // Record usage
          recordUsage(selectedConnectionId)
        }
      }

      // If connection succeeds, redirect to dashboard
      router.push("/dashboard")
    } catch (error) {
      // Error is handled by the store
      console.error("Connection error:", error)
    }
  }

  /**
   * Handles field value changes
   */
  const handleChange = (field: keyof ConnectionFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))

    // If manually editing fields while a connection is selected,
    // we switch to "New connection" mode if values differ too much (optional)
    // For now we keep selection active but modify values.

    // Detect API key type if modified field is apiKey
    if (field === "apiKey" && value.trim()) {
      const keyType = isServiceRoleKey(value) ? "service_role" : "anon"
      setDetectedKeyType(keyType)
      // Check if it's sb_secret_* format
      setIsSecretKey(value.startsWith("sb_secret_"))
    } else if (field === "apiKey" && !value.trim()) {
      setDetectedKeyType(null)
      setIsSecretKey(false)
    }

    // Clear validation error for this field
    if (field in validationErrors && validationErrors[field as keyof typeof validationErrors]) {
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

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Connect to Supabase</CardTitle>
        <CardDescription>
          Enter your Supabase credentials to access the dashboard
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Saved connection selection */}
          {connections.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="savedConnection">Saved connections</Label>
              <Select
                value={selectedConnectionId}
                onValueChange={handleConnectionSelect}
              >
                <SelectTrigger id="savedConnection">
                  <SelectValue placeholder="Choose a connection..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">-- New connection --</SelectItem>
                  {connections.map(connection => (
                    <SelectItem key={connection.id} value={connection.id}>
                      {connection.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Delete button for selected connection */}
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
                    Delete this connection
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Connection name (for saving) */}
          <div className="space-y-2">
            <Label htmlFor="connectionName">
              Connection name (optional)
            </Label>
            <Input
              id="connectionName"
              placeholder="e.g. Production Project"
              value={connectionName}
              onChange={e => setConnectionName(e.target.value)}
              disabled={isLoading}
            />
            <p className="text-[10px] text-muted-foreground">
              Give a name to save this configuration in your list.
            </p>
          </div>

          {/* Supabase URL */}
          <div className="space-y-2">
            <Label htmlFor="url">Supabase Project URL</Label>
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

          {/* Supabase API Key */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="apiKey">Supabase API Key</Label>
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
              <div className="p-3 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-md">
                🔑 <strong>Admin Mode enabled</strong> - Full access to your
                database (RLS disabled). Perfect for administration.
              </div>
            )}
            {detectedKeyType === "anon" && (
              <p className="text-xs text-muted-foreground">
                Anon Key Mode detected. You can authenticate after connecting
                to access protected data.
              </p>
            )}
            {!detectedKeyType && (
              <p className="text-xs text-muted-foreground">
                Key available in Settings → API of your Supabase project
              </p>
            )}
          </div>

          {/* JWT Secret (only for sb_secret_* keys) */}
          {isSecretKey && (
            <div className="space-y-2 p-4 bg-amber-50 border border-amber-200 rounded-md">
              <div className="flex items-start gap-2 mb-3">
                <div className="text-amber-600 text-sm flex-shrink-0">⚠️</div>
                <div className="text-xs text-amber-800">
                  <strong>sb_secret_* keys don't work in browsers</strong>
                  <br />
                  SupAdmin's UI makes REST API calls that require browser-compatible tokens.
                  <br /><br />
                  <strong>Available options:</strong>
                  <ul className="list-disc ml-4 mt-2 space-y-1">
                    <li><strong>Provide JWT Secret below</strong> - We'll generate a compatible token (experimental)</li>
                    <li><strong>Use legacy JWT keys</strong> - If your project still has the old eyJ... format</li>
                    <li><strong>Use sb_publishable_* key</strong> - For user authentication (limited access)</li>
                  </ul>
                  <br />
                  <strong>🚧 Coming soon:</strong> Server-side proxy to use sb_secret_* directly
                </div>
              </div>
              <Label htmlFor="jwtSecret">JWT Secret (required for sb_secret_* keys)</Label>
              <Input
                id="jwtSecret"
                type="password"
                placeholder="Your JWT secret from Settings → API → JWT Secret"
                value={formData.jwtSecret || ""}
                onChange={e => handleChange("jwtSecret" as any, e.target.value)}
                disabled={isLoading}
                autoComplete="off"
              />
              <p className="text-[10px] text-amber-700">
                Without this, the sb_secret_* key won't work. Find it in your Supabase 
                project: Settings → API → JWT Secret
              </p>
            </div>
          )}

          {/* Remember Me & Session Duration */}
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
                  Remember me
                </Label>
              </div>
            </div>

            {formData.rememberMe && (
              <div className="space-y-2 pl-6 animate-in fade-in slide-in-from-top-2 duration-200">
                <Label
                  htmlFor="sessionDuration"
                  className="text-xs text-muted-foreground"
                >
                  Session duration
                </Label>
                <Select
                  value={formData.sessionDuration}
                  onValueChange={value =>
                    setFormData(prev => ({ ...prev, sessionDuration: value }))
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger id="sessionDuration" className="h-8 text-sm">
                    <SelectValue placeholder="Choose a duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30m">30 minutes</SelectItem>
                    <SelectItem value="1d">1 day</SelectItem>
                    <SelectItem value="1w">1 week</SelectItem>
                    <SelectItem value="30d">30 days</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground">
                  Your credentials will be kept for this duration.
                </p>
              </div>
            )}
          </div>

          {/* Connection error */}
          {storeError && (
            <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md">
              {storeError}
            </div>
          )}

          {/* Submit button */}
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !formData.url || !formData.apiKey}
          >
            {isLoading ? "Connecting..." : "Connect"}
          </Button>

          {/* Help */}
          <div className="pt-4 text-xs text-muted-foreground space-y-2">
            <p className="font-medium">How to find your credentials?</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Log in to your Supabase project</li>
              <li>Go to Settings → API</li>
              <li>
                Copy the project URL and your API key (anon or service_role)
              </li>
            </ol>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
