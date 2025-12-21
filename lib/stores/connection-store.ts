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
} from "../../types/connection.types"
import {
  createSupabaseClient,
  resetSupabaseClient,
  testConnection,
} from "../supabase/client-factory"
import { SessionExpiredError } from "../errors/auth-errors"
import { isServiceRoleKey } from "../utils/validators"
import { useSessionsStore } from "./sessions-store"

// Clé pour le localStorage
const STORAGE_KEY = "supabase_credentials"
// Timeout de session par défaut : 30 minutes en ms
export const DEFAULT_SESSION_TIMEOUT = 30 * 60 * 1000

/**
 * Encode les données en base64 (sécurité basique)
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
 * Decode les données depuis base64
 */
function decodeData(encoded: string): StoredCredentials | null {
  try {
    return JSON.parse(atob(encoded))
  } catch (e) {
    return null
  }
}

/**
 * Charge les credentials depuis le localStorage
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
    console.error("Erreur lors du chargement des credentials:", error)
    return null
  }
}

/**
 * Sauvegarde les credentials dans le localStorage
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

  // Ne pas sauvegarder si "Remember me" n'est pas coché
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
    console.error("Erreur lors de la sauvegarde des credentials:", error)
  }
}

/**
 * Supprime les credentials du localStorage
 */
function removeCredentialsFromStorage(): void {
  if (typeof window === "undefined") {
    return
  }

  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error("Erreur lors de la suppression des credentials:", error)
  }
}

/**
 * Store Zustand pour la gestion de la connexion
 */
export const useConnectionStore = create<ConnectionStore>((set, get) => ({
  credentials: null,
  authCredentials: null,
  isConnected: false,
  isAuthenticated: false,
  error: null,
  isLoading: false,

  /**
   * Définit les credentials et initialise le client Supabase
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
      // Teste la connexion avant de sauvegarder
      const testResult = await testConnection(credentials)

      if (!testResult.isValid) {
        set({
          error: testResult.error || "Connexion échouée",
          isLoading: false,
          isConnected: false,
        })
        return
      }

      // Stocker le type de clé détecté
      credentials.keyType = testResult.keyType

      // Crée le client Supabase
      createSupabaseClient(credentials)

      // Sauvegarde dans le localStorage si demandé
      if (credentials.rememberMe) {
        saveCredentialsToStorage(credentials)
      } else {
        // S'assurer de nettoyer le storage si l'utilisateur se reconnecte sans "remember me"
        removeCredentialsFromStorage()
      }

      set({
        credentials,
        isConnected: true,
        error: null,
        isLoading: false,
      })

      // Sauvegarder la session si rememberMe est activé
      if (credentials.rememberMe) {
        const { saveSession } = useSessionsStore.getState()
        // Générer un nom par défaut basé sur l'URL
        const defaultName = (() => {
          try {
            const urlObj = new URL(credentials.url)
            const projectRef = urlObj.hostname.split(".")[0]
            return `Projet ${projectRef}`
          } catch {
            return "Nouvelle connexion"
          }
        })()

        saveSession(defaultName, credentials)
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Erreur de connexion",
        isLoading: false,
        isConnected: false,
      })
    }
  },

  /**
   * Authentifie l'utilisateur avec email/password (mode anon key uniquement)
   */
  login: async (email: string, password: string) => {
    const { credentials } = get()

    if (!credentials) {
      set({ error: "Aucune connexion établie" })
      return
    }

    // Ne permettre le login que si on utilise une anon key
    if (credentials.keyType === "service_role") {
      set({
        error: "L'authentification n'est pas nécessaire en mode service_role",
      })
      return
    }

    set({ isLoading: true, error: null })

    try {
      // Créer un client Supabase pour l'authentification
      const authClient = createClient(credentials.url, credentials.apiKey)

      const { data, error } = await authClient.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        set({
          error: `Erreur d'authentification: ${error.message}`,
          isLoading: false,
        })
        return
      }

      if (!data.session) {
        set({
          error: "Impossible d'obtenir la session",
          isLoading: false,
        })
        return
      }

      // Stocker les credentials d'authentification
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

      // Mettre à jour le localStorage si rememberMe est actif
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
          error instanceof Error ? error.message : "Erreur d'authentification",
        isLoading: false,
      })
    }
  },

  /**
   * Déconnecte l'utilisateur authentifié (garde la connexion DB)
   */
  logout: () => {
    set({
      authCredentials: null,
      isAuthenticated: false,
    })

    // Nettoyer authCredentials du localStorage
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
   * Déconnecte et nettoie les credentials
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
   * Efface l'erreur actuelle
   */
  clearError: () => {
    set({ error: null })
  },

  /**
   * Initialise le store depuis le localStorage
   * À appeler au chargement de l'application
   */
  /**
   * Initializes the store from localStorage on app startup.
   * Checks for session expiration.
   */
  initializeFromStorage: () => {
    const stored = loadCredentialsFromStorage()
    if (stored) {
      // Vérification du timeout de session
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
        // Mise à jour de l'activité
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
        // Si les credentials stockés sont invalides, on les supprime
        removeCredentialsFromStorage()
        set({
          credentials: null,
          isConnected: false,
          error: "Session expirée ou credentials invalides",
        })
      }
    }
  },

  /**
   * Vérifie si la session est toujours valide
   */
  checkSession: () => {
    const { credentials, disconnect } = get()
    if (!credentials) return false

    // Si on a des credentials en mémoire mais pas de rememberMe, c'est une session temporaire (valide tant que l'onglet est ouvert)
    if (!credentials.rememberMe) return true

    // Si rememberMe, on vérifie le timeout par rapport au localStorage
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
   * Met à jour le timestamp d'activité
   */
  updateActivity: () => {
    const { credentials } = get()
    // On met à jour seulement si rememberMe est actif
    if (credentials?.rememberMe) {
      const stored = loadCredentialsFromStorage()
      if (stored) {
        stored.lastActive = Date.now()
        localStorage.setItem(STORAGE_KEY, encodeData(stored))
      }
    }
  },
}))
