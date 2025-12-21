"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Bot,
  Key,
  Save,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
} from "lucide-react"
import { toast } from "sonner"

type AIProvider = "anthropic" | "openai"

interface AISettings {
  provider: AIProvider
  apiKey: string
}

export function AISettings() {
  const [settings, setSettings] = useState<AISettings>({
    provider: "anthropic",
    apiKey: "",
  })
  const [showApiKey, setShowApiKey] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedProvider =
      (localStorage.getItem("ai-provider") as AIProvider) || "anthropic"
    const savedApiKey = localStorage.getItem("ai-api-key") || ""

    setSettings({
      provider: savedProvider,
      apiKey: savedApiKey,
    })
  }, [])

  const handleSave = async () => {
    setIsLoading(true)

    try {
      // Validate API key format
      if (settings.apiKey.trim()) {
        if (
          settings.provider === "anthropic" &&
          !settings.apiKey.startsWith("sk-ant-")
        ) {
          throw new Error('Anthropic API key should start with "sk-ant-"')
        }
        if (
          settings.provider === "openai" &&
          !settings.apiKey.startsWith("sk-")
        ) {
          throw new Error('OpenAI API key should start with "sk-"')
        }
      }

      // Save to localStorage
      localStorage.setItem("ai-provider", settings.provider)
      localStorage.setItem("ai-api-key", settings.apiKey)

      toast.success("AI settings saved successfully")
    } catch (error: any) {
      toast.error(error.message || "Failed to save AI settings")
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    localStorage.removeItem("ai-provider")
    localStorage.removeItem("ai-api-key")
    setSettings({ provider: "anthropic", apiKey: "" })
    toast.success("AI settings cleared")
  }

  const isConfigured = settings.apiKey.trim().length > 0

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Bot className="h-5 w-5" />
        <h3 className="font-medium">AI Assistant Configuration</h3>
      </div>

      <p className="text-sm text-muted-foreground">
        Configure your AI provider and API key to enable the Panel Assistant for
        intelligent dashboard creation.
      </p>

      {isConfigured ? (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700">
            AI assistant is configured and ready to use.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="border-amber-200 bg-amber-50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-700">
            Configure your AI API key to enable the Panel Assistant feature.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">AI Provider</label>
          <Select
            value={settings.provider}
            onValueChange={(value: AIProvider) =>
              setSettings(prev => ({ ...prev, provider: value }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
              <SelectItem value="openai">OpenAI (GPT)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">API Key</label>
          <div className="relative">
            <Input
              type={showApiKey ? "text" : "password"}
              placeholder={
                settings.provider === "anthropic" ? "sk-ant-..." : "sk-..."
              }
              value={settings.apiKey}
              onChange={e =>
                setSettings(prev => ({ ...prev, apiKey: e.target.value }))
              }
              className="pr-20"
            />
            <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-3">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setShowApiKey(!showApiKey)}
              >
                {showApiKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Your API key is stored locally and never sent to our servers.
            {settings.provider === "anthropic"
              ? " Get your key from https://console.anthropic.com"
              : " Get your key from https://platform.openai.com"}
          </p>
        </div>

        <div className="flex gap-2 pt-2">
          <Button onClick={handleSave} disabled={isLoading} className="gap-2">
            <Save className="h-4 w-4" />
            {isLoading ? "Saving..." : "Save Settings"}
          </Button>

          {isConfigured && (
            <Button variant="outline" onClick={handleClear}>
              Clear Settings
            </Button>
          )}
        </div>
      </div>

      {isConfigured && (
        <div className="p-4 border rounded-lg bg-muted/50">
          <h4 className="font-medium text-sm mb-2">Panel Assistant Features</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Analyze your database structure and relationships</li>
            <li>• Suggest optimal chart types for your data</li>
            <li>• Generate SQL queries for complex visualizations</li>
            <li>• Create panels with intelligent configuration</li>
            <li>• Answer questions about your database</li>
          </ul>
        </div>
      )}
    </div>
  )
}
