/**
 * Zustand Store for managing Supabase connection state.
 * Handles credential storage, session validation, and client initialization.
 */

import { create } from "zustand"
import { createClient } from "@supabase/supabase-js"
import type {
  ConnectionStore,
  SupabaseCredentials,
  StoredCredentials,
  AuthCredentials,
} from "@supadmin/types"
import {
  createSupabaseClient,
  resetSupabaseClient,
  testConnection,
} from "../supabase/client-factory"
import { SessionExpiredError } from "../errors/auth-errors"
import { useSessionsStore } from "./sessions-store"

// Key for localStorage
const STORAGE_KEY = "supabase_credentials"
// Default session timeout: 30 minutes in ms
export const DEFAULT_SESSION_TIMEOUT = 30 * 60 * 1000

/**
 * Encodes data in base64 (basic security)
 */
/**
 * Encodes sensitive data to base64 (basic obfuscation, not encryption).
 *
 * @param data - The credentials object to encode
 * @returns Base64 string
 */
function encodeData(data: StoredCredentials): string {
  try {
    return btoa(JSON.stringify(data))
  } catch (e) {
    return ""
  }
}

/**
 * Decodes data from base64
 */
function decodeData(encoded: string): StoredCredentials | null {
  try {
    return JSON.parse(atob(encoded))
  } catch (e) {
    return null
  }
}

/**
 * Loads credentials from localStorage
 */
/**
 * Retrieves credentials from localStorage.
 *
 * @returns The stored credentials object or null if not found/valid
 */
function loadCredentialsFromStorage(): StoredCredentials | null {
  if (typeof window === "undefined") {
    return null
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return null
    }

    return decodeData(stored)
  } catch (error) {
    console.error("Error loading credentials:", error)
    return null
  }
}

/**
 * Saves credentials to localStorage
 */
/**
 * Saves credentials to localStorage.
 * Only saves if "rememberMe" is true.
 *
 * @param credentials - The credentials to store
 */
function saveCredentialsToStorage(credentials: SupabaseCredentials): void {
  if (typeof window === "undefined") {
    return
  }

  // Do not save if "Remember me" is not checked
  if (!credentials.rememberMe) {
    return
  }

  try {
    const dataToStore: StoredCredentials = {
      ...credentials,
      lastActive: Date.now(),
    }
    localStorage.setItem(STORAGE_KEY, encodeData(dataToStore))
  } catch (error) {
    console.error("Error saving credentials:", error)
  }
}

/**
 * Removes credentials from localStorage
 */
function removeCredentialsFromStorage(): void {
  if (typeof window === "undefined") {
    return
  }

  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error("Error removing credentials:", error)
  }
}

/**
 * Zustand store for connection management
 */
export const useConnectionStore = create<ConnectionStore>((set, get) => ({
  credentials: null,
  authCredentials: null,
  isConnected: false,
  isAuthenticated: false,
  error: null,
  isLoading: false,

  /**
   * Sets credentials and initializes the Supabase client
   */
  /**
   * Sets new credentials, validates the connection, and initializes the Supabase client.
   * Persists to storage if requested.
   *
   * @param credentials - The new credentials to use
   */
  setCredentials: async (credentials: SupabaseCredentials) => {
    set({ isLoading: true, error: null })

    try {
      // If sb_secret_* key with JWT secret provided, generate service_role token
      if (credentials.apiKey.startsWith("sb_secret_") && credentials.jwtSecret) {
        try {
          const response = await fetch("/api/generate-jwt", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              jwtSecret: credentials.jwtSecret,
              supabaseUrl: credentials.url,
            }),
          })

          if (!response.ok) {
            const error = await response.json()
            set({
              error: error.error || "Failed to generate JWT token",
              isLoading: false,
              isConnected: false,
            })
            return
          }

          const { token } = await response.json()
          
          // Replace sb_secret_* with generated JWT for client use
          credentials.apiKey = token
          credentials.keyType = "service_role"
        } catch (error) {
          set({
            error: "Failed to generate service_role token. Check your JWT secret.",
            isLoading: false,
            isConnected: false,
          })
          return
        }
      }

      // Test connection before saving
      const testResult = await testConnection(credentials)

      if (!testResult.isValid) {
        set({
          error: testResult.error || "Connection failed",
          isLoading: false,
          isConnected: false,
        })
        return
      }

      // Store detected key type
      credentials.keyType = testResult.keyType

      // Create Supabase client
      createSupabaseClient(credentials)

      // Save to localStorage if requested
      if (credentials.rememberMe) {
        saveCredentialsToStorage(credentials)
      } else {
        // Ensure storage is cleared if user reconnects without "remember me"
        removeCredentialsFromStorage()
      }

      set({
        credentials,
        isConnected: true,
        error: null,
        isLoading: false,
      })

      // Save session if rememberMe is enabled
      if (credentials.rememberMe) {
        const { saveSession } = useSessionsStore.getState()
        // Generate a default name based on the URL
        const defaultName = (() => {
          try {
            const urlObj = new URL(credentials.url)
            const projectRef = urlObj.hostname.split(".")[0]
            return `Project ${projectRef}`
          } catch {
            return "New connection"
          }
        })()

        saveSession(defaultName, credentials)
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Connection error",
        isLoading: false,
        isConnected: false,
      })
    }
  },

  /**
   * Authenticates the user with email/password (anon key mode only)
   */
  login: async (email: string, password: string) => {
    const { credentials } = get()

    if (!credentials) {
      set({ error: "No connection established" })
      return
    }

    // Only allow login if using an anon key
    if (credentials.keyType === "service_role") {
      set({
        error: "Authentication is not necessary in service_role mode",
      })
      return
    }

    set({ isLoading: true, error: null })

    try {
      // Create a Supabase client for authentication
      const authClient = createClient(credentials.url, credentials.apiKey)

      const { data, error } = await authClient.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        set({
          error: `Authentication error: ${error.message}`,
          isLoading: false,
        })
        return
      }

      if (!data.session) {
        set({
          error: "Unable to obtain session",
          isLoading: false,
        })
        return
      }

      // Store authentication credentials
      const authCreds: AuthCredentials = {
        email,
        accessToken: data.session.access_token,
      }

      set({
        authCredentials: authCreds,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      })

      // Update localStorage if rememberMe is active
      if (credentials.rememberMe) {
        const stored = loadCredentialsFromStorage()
        if (stored) {
          stored.authCredentials = authCreds
          localStorage.setItem(STORAGE_KEY, encodeData(stored))
        }
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Authentication error",
        isLoading: false,
      })
    }
  },

  /**
   * Logs out the authenticated user (keeps DB connection)
   */
  logout: () => {
    set({
      authCredentials: null,
      isAuthenticated: false,
    })

    // Clear authCredentials from localStorage
    const { credentials } = get()
    if (credentials?.rememberMe) {
      const stored = loadCredentialsFromStorage()
      if (stored) {
        delete stored.authCredentials
        localStorage.setItem(STORAGE_KEY, encodeData(stored))
      }
    }
  },

  /**
   * Disconnects and clears credentials
   */
  /**
   * Disconnects the current session, clears the store, and removes credentials from storage.
   */
  disconnect: () => {
    resetSupabaseClient()
    removeCredentialsFromStorage()
    set({
      credentials: null,
      authCredentials: null,
      isConnected: false,
      isAuthenticated: false,
      error: null,
      isLoading: false,
    })
  },

  /**
   * Clears the current error
   */
  clearError: () => {
    set({ error: null })
  },

  /**
   * Initializes the store from localStorage
   * To be called on application load
   */
  /**
   * Initializes the store from localStorage on app startup.
   * Checks for session expiration.
   */
  initializeFromStorage: () => {
    const stored = loadCredentialsFromStorage()
    if (stored) {
      // Check for session timeout
      const now = Date.now()
      const timeout = stored.sessionDuration || DEFAULT_SESSION_TIMEOUT

      if (now - stored.lastActive > timeout) {
        removeCredentialsFromStorage()
        set({
          credentials: null,
          isConnected: false,
          error: new SessionExpiredError().message,
        })
        return
      }

      try {
        // Update activity
        stored.lastActive = now
        localStorage.setItem(STORAGE_KEY, encodeData(stored))

        createSupabaseClient(stored)
        set({
          credentials: stored,
          authCredentials: stored.authCredentials || null,
          isConnected: true,
          isAuthenticated: !!stored.authCredentials?.accessToken,
          error: null,
        })
      } catch (error) {
        // If stored credentials are invalid, remove them
        removeCredentialsFromStorage()
        set({
          credentials: null,
          isConnected: false,
          error: "Session expired or invalid credentials",
        })
      }
    }
  },

  /**
   * Checks if the session is still valid
   */
  checkSession: () => {
    const { credentials, disconnect } = get()
    if (!credentials) return false

    // If we have credentials in memory but no rememberMe, it's a temporary session (valid as long as the tab is open)
    if (!credentials.rememberMe) return true

    // If rememberMe, check timeout against localStorage
    const stored = loadCredentialsFromStorage()
    if (!stored) {
      disconnect()
      return false
    }

    const now = Date.now()
    const timeout = stored.sessionDuration || DEFAULT_SESSION_TIMEOUT

    if (now - stored.lastActive > timeout) {
      disconnect()
      set({ error: new SessionExpiredError().message })
      return false
    }

    return true
  },

  /**
   * Updates the activity timestamp
   */
  updateActivity: () => {
    const { credentials } = get()
    // Update only if rememberMe is active
    if (credentials?.rememberMe) {
      const stored = loadCredentialsFromStorage()
      if (stored) {
        stored.lastActive = Date.now()
        localStorage.setItem(STORAGE_KEY, encodeData(stored))
      }
    }
  },
}))
