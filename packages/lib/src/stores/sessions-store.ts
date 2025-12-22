/**
 * Zustand Store for managing saved Supabase sessions.
 * Allows users to save multiple connections and reconnect with one click.
 */

import { create } from "zustand"
import type {
  SessionsStore,
  SavedSession,
  SupabaseCredentials,
} from "@supadmin/types"

// Key for localStorage
const SESSIONS_STORAGE_KEY = "supabase_saved_sessions"
// Maximum number of saved sessions
const MAX_SESSIONS = 10

/**
 * Encodes data in base64 (basic security)
 */
function encodeData(data: SavedSession[]): string {
  try {
    return btoa(JSON.stringify(data))
  } catch (e) {
    return ""
  }
}

/**
 * Decodes data from base64
 */
function decodeData(encoded: string): SavedSession[] | null {
  try {
    return JSON.parse(atob(encoded))
  } catch (e) {
    return null
  }
}

/**
 * Loads sessions from localStorage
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

    // Sort by last used date (most recent first)
    return sessions.sort((a, b) => b.lastUsed - a.lastUsed)
  } catch (error) {
    console.error("Error loading sessions:", error)
    return []
  }
}

/**
 * Saves sessions to localStorage
 */
function saveSessionsToStorage(sessions: SavedSession[]): void {
  if (typeof window === "undefined") {
    return
  }

  try {
    // Limit the number of saved sessions
    const limitedSessions = sessions.slice(0, MAX_SESSIONS)
    localStorage.setItem(SESSIONS_STORAGE_KEY, encodeData(limitedSessions))
  } catch (error) {
    console.error("Error saving sessions:", error)
  }
}

/**
 * Generates a unique identifier for a session
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Creates a default name based on the Supabase URL
 */
function generateDefaultName(url: string): string {
  try {
    const urlObj = new URL(url)
    const projectRef = urlObj.hostname.split(".")[0]
    return `Project ${projectRef}`
  } catch {
    return "New connection"
  }
}

/**
 * Zustand store for session management
 */
export const useSessionsStore = create<SessionsStore>((set, get) => ({
  sessions: [],
  isLoading: false,
  error: null,

  /**
   * Loads sessions from localStorage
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
            : "Error loading sessions",
        isLoading: false,
      })
    }
  },

  /**
   * Saves a new session
   */
  saveSession: (name: string, credentials: SupabaseCredentials) => {
    set({ isLoading: true, error: null })

    try {
      const { sessions } = get()

      // Check if a session with this URL and apiKey already exists
      const existingIndex = sessions.findIndex(
        s => s.url === credentials.url && s.apiKey === credentials.apiKey
      )

      let updatedSessions: SavedSession[]

      if (existingIndex !== -1) {
        // Update existing session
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
        // Create a new session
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

      // Sort by last used date
      updatedSessions.sort((a, b) => b.lastUsed - a.lastUsed)

      // Save to localStorage
      saveSessionsToStorage(updatedSessions)

      set({ sessions: updatedSessions, isLoading: false })
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Error saving session",
        isLoading: false,
      })
    }
  },

  /**
   * Deletes a session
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
            : "Error deleting session",
        isLoading: false,
      })
    }
  },

  /**
   * Updates a session name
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
            : "Error updating name",
        isLoading: false,
      })
    }
  },

  /**
   * Deletes all sessions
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
            : "Error deleting sessions",
        isLoading: false,
      })
    }
  },

  /**
   * Clears the current error
   */
  clearError: () => {
    set({ error: null })
  },
}))
