"use client"

/**
 * Composant pour afficher la liste des sessions récentes
 * Permet une connexion rapide en 1-click
 */

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Clock, Trash2, Key, Shield } from "lucide-react"
import { Button } from "./ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card"
import { useSessionsStore } from "../lib/stores/sessions-store"
import { useConnectionStore } from "../lib/stores/connection-store"
import type { SavedSession } from "../types/connection.types"

interface RecentSessionsListProps {
  onSessionSelect?: () => void
}

export function RecentSessionsList({
  onSessionSelect,
}: RecentSessionsListProps) {
  const router = useRouter()
  const {
    sessions,
    loadSessions,
    deleteSession,
    error: sessionsError,
  } = useSessionsStore()
  const { setCredentials, isLoading: isConnecting } = useConnectionStore()
  const [connectingSessionId, setConnectingSessionId] = useState<string | null>(
    null
  )

  // Charger les sessions au montage du composant
  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  /**
   * Gère la connexion rapide à une session
   */
  const handleQuickConnect = async (session: SavedSession) => {
    setConnectingSessionId(session.id)

    try {
      await setCredentials({
        url: session.url,
        apiKey: session.apiKey,
        keyType: session.keyType,
        rememberMe: true, // Toujours activer rememberMe pour les sessions sauvegardées
      })

      // Si la connexion réussit, mettre à jour lastUsed
      const { saveSession } = useSessionsStore.getState()
      saveSession(session.name, {
        url: session.url,
        apiKey: session.apiKey,
        keyType: session.keyType,
        rememberMe: true,
      })

      // Callback optionnel
      if (onSessionSelect) {
        onSessionSelect()
      }

      // Rediriger vers le dashboard
      router.push("/dashboard")
    } catch (error) {
      console.error("Erreur lors de la connexion rapide:", error)
    } finally {
      setConnectingSessionId(null)
    }
  }

  /**
   * Gère la suppression d'une session
   */
  const handleDeleteSession = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation() // Empêcher la connexion lors du clic sur supprimer

    if (confirm("Êtes-vous sûr de vouloir supprimer cette session ?")) {
      deleteSession(sessionId)
    }
  }

  /**
   * Formate la date de dernière utilisation
   */
  const formatLastUsed = (timestamp: number): string => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "À l'instant"
    if (minutes < 60) return `Il y a ${minutes} min`
    if (hours < 24) return `Il y a ${hours}h`
    if (days === 1) return "Hier"
    if (days < 7) return `Il y a ${days} jours`

    return new Date(timestamp).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  // Si pas de sessions, ne rien afficher
  if (sessions.length === 0) {
    return null
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Sessions récentes
        </CardTitle>
        <CardDescription>
          Reconnectez-vous en un clic à vos projets Supabase
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {sessionsError && (
          <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md mb-3">
            {sessionsError}
          </div>
        )}

        {sessions.map(session => {
          const isConnectingToThis = connectingSessionId === session.id
          const keyTypeIcon = session.keyType === "service_role" ? Shield : Key
          const keyTypeColor =
            session.keyType === "service_role"
              ? "text-red-600"
              : "text-blue-600"
          const KeyIcon = keyTypeIcon

          return (
            <div
              key={session.id}
              className="group relative flex items-center justify-between p-3 border rounded-lg hover:bg-accent hover:border-primary transition-colors cursor-pointer"
              onClick={() => handleQuickConnect(session)}
            >
              {/* Info de la session */}
              <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center gap-2 mb-1">
                  <KeyIcon
                    className={`h-4 w-4 ${keyTypeColor} flex-shrink-0`}
                  />
                  <p className="font-medium text-sm truncate">{session.name}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs text-muted-foreground truncate">
                    {new URL(session.url).hostname}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatLastUsed(session.lastUsed)}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {isConnectingToThis ? (
                  <div className="px-4 py-1.5 text-xs text-primary">
                    Connexion...
                  </div>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 px-3 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={e => handleDeleteSession(e, session.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          )
        })}

        <div className="pt-2 text-xs text-muted-foreground text-center">
          Vos credentials sont stockés localement et chiffrés
        </div>
      </CardContent>
    </Card>
  )
}
