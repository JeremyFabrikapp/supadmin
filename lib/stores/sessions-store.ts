/**
 * Zustand Store for managing saved Supabase sessions.
 * Allows users to save multiple connections and reconnect with one click.
 */

import { create } from "zustand"
import type {
  SessionsStore,
  SavedSession,
  SupabaseCredentials,
} from "../../types/connection.types"

// Clé pour le localStorage
const SESSIONS_STORAGE_KEY = "supabase_saved_sessions"
// Nombre maximum de sessions sauvegardées
const MAX_SESSIONS = 10

/**
 * Encode les données en base64 (sécurité basique)
 */
function encodeData(data: SavedSession[]): string {
  try {
    return btoa(JSON.stringify(data))
  } catch (e) {
    return ""
  }
}

/**
 * Decode les données depuis base64
 */
function decodeData(encoded: string): SavedSession[] | null {
  try {
    return JSON.parse(atob(encoded))
  } catch (e) {
    return null
  }
}

/**
 * Charge les sessions depuis le localStorage
 */
function loadSessionsFromStorage(): SavedSession[] {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const stored = localStorage.getItem(SESSIONS_STORAGE_KEY)
    if (!stored) {
      return []
    }

    const sessions = decodeData(stored)
    if (!sessions || !Array.isArray(sessions)) {
      return []
    }

    // Trier par date de dernière utilisation (plus récent en premier)
    return sessions.sort((a, b) => b.lastUsed - a.lastUsed)
  } catch (error) {
    console.error("Erreur lors du chargement des sessions:", error)
    return []
  }
}

/**
 * Sauvegarde les sessions dans le localStorage
 */
function saveSessionsToStorage(sessions: SavedSession[]): void {
  if (typeof window === "undefined") {
    return
  }

  try {
    // Limiter le nombre de sessions sauvegardées
    const limitedSessions = sessions.slice(0, MAX_SESSIONS)
    localStorage.setItem(SESSIONS_STORAGE_KEY, encodeData(limitedSessions))
  } catch (error) {
    console.error("Erreur lors de la sauvegarde des sessions:", error)
  }
}

/**
 * Génère un identifiant unique pour une session
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Crée un nom par défaut basé sur l'URL Supabase
 */
function generateDefaultName(url: string): string {
  try {
    const urlObj = new URL(url)
    const projectRef = urlObj.hostname.split(".")[0]
    return `Projet ${projectRef}`
  } catch {
    return "Nouvelle connexion"
  }
}

/**
 * Store Zustand pour la gestion des sessions
 */
export const useSessionsStore = create<SessionsStore>((set, get) => ({
  sessions: [],
  isLoading: false,
  error: null,

  /**
   * Charge les sessions depuis le localStorage
   */
  loadSessions: () => {
    set({ isLoading: true, error: null })

    try {
      const sessions = loadSessionsFromStorage()
      set({ sessions, isLoading: false })
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors du chargement des sessions",
        isLoading: false,
      })
    }
  },

  /**
   * Sauvegarde une nouvelle session
   */
  saveSession: (name: string, credentials: SupabaseCredentials) => {
    set({ isLoading: true, error: null })

    try {
      const { sessions } = get()

      // Vérifier si une session avec cette URL et apiKey existe déjà
      const existingIndex = sessions.findIndex(
        s => s.url === credentials.url && s.apiKey === credentials.apiKey
      )

      let updatedSessions: SavedSession[]

      if (existingIndex !== -1) {
        // Mettre à jour la session existante
        updatedSessions = [...sessions]
        const existingSession = updatedSessions[existingIndex]
        if (existingSession) {
          updatedSessions[existingIndex] = {
            id: existingSession.id,
            name: name || existingSession.name,
            url: existingSession.url,
            apiKey: existingSession.apiKey,
            keyType: credentials.keyType,
            lastUsed: Date.now(),
            createdAt: existingSession.createdAt,
          }
        }
      } else {
        // Créer une nouvelle session
        const newSession: SavedSession = {
          id: generateSessionId(),
          name: name || generateDefaultName(credentials.url),
          url: credentials.url,
          apiKey: credentials.apiKey,
          keyType: credentials.keyType,
          lastUsed: Date.now(),
          createdAt: Date.now(),
        }

        updatedSessions = [newSession, ...sessions]
      }

      // Trier par date de dernière utilisation
      updatedSessions.sort((a, b) => b.lastUsed - a.lastUsed)

      // Sauvegarder dans le localStorage
      saveSessionsToStorage(updatedSessions)

      set({ sessions: updatedSessions, isLoading: false })
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors de la sauvegarde de la session",
        isLoading: false,
      })
    }
  },

  /**
   * Supprime une session
   */
  deleteSession: (sessionId: string) => {
    set({ isLoading: true, error: null })

    try {
      const { sessions } = get()
      const updatedSessions = sessions.filter(s => s.id !== sessionId)

      saveSessionsToStorage(updatedSessions)
      set({ sessions: updatedSessions, isLoading: false })
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors de la suppression de la session",
        isLoading: false,
      })
    }
  },

  /**
   * Met à jour le nom d'une session
   */
  updateSessionName: (sessionId: string, newName: string) => {
    set({ isLoading: true, error: null })

    try {
      const { sessions } = get()
      const updatedSessions = sessions.map(s =>
        s.id === sessionId ? { ...s, name: newName } : s
      )

      saveSessionsToStorage(updatedSessions)
      set({ sessions: updatedSessions, isLoading: false })
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors de la mise à jour du nom",
        isLoading: false,
      })
    }
  },

  /**
   * Supprime toutes les sessions
   */
  clearSessions: () => {
    set({ isLoading: true, error: null })

    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(SESSIONS_STORAGE_KEY)
      }
      set({ sessions: [], isLoading: false })
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors de la suppression des sessions",
        isLoading: false,
      })
    }
  },

  /**
   * Efface l'erreur actuelle
   */
  clearError: () => {
    set({ error: null })
  },
}))
