/**
 * Types pour la gestion de la connexion à Supabase
 */

export type KeyType = "anon" | "service_role"

export interface SupabaseCredentials {
  url: string
  apiKey: string // Renommé de 'anonKey' pour être plus générique
  keyType?: KeyType // Détecté automatiquement
  rememberMe?: boolean
  sessionDuration?: number // Durée de session en ms
  dbPassword?: string // Mot de passe PostgreSQL (optionnel, pour fonctions RPC)
  dbConnectionString?: string // URL de connexion PostgreSQL complète (optionnel, prioritaire sur les credentials individuels)
  jwtSecret?: string // JWT secret for forging service_role tokens (workaround for sb_secret_* browser limitation)
}

export interface AuthCredentials {
  email?: string
  password?: string
  accessToken?: string // Token d'authentification Supabase
}

export interface StoredCredentials extends SupabaseCredentials {
  lastActive: number // Timestamp de la dernière activité
  authCredentials?: AuthCredentials // Credentials d'authentification si mode anon
}

/**
 * Représente une session sauvegardée avec un nom personnalisé
 */
export interface SavedSession {
  id: string // Identifiant unique de la session
  name: string // Nom personnalisé de la session (ex: "Projet Production")
  url: string // URL Supabase
  apiKey: string // Clé API (chiffrée)
  keyType?: KeyType // Type de clé (anon ou service_role)
  lastUsed: number // Timestamp de la dernière utilisation
  createdAt: number // Timestamp de création
}
/**
 * Représente une connexion sauvegardée explicitement
 */
export interface SavedConnection {
  id: string
  name: string
  credentials: SupabaseCredentials
  createdAt: number
  lastUsedAt: number
}

/**
 * Database credentials interface used by both RPC and Views
 */
export interface DatabaseCredentials {
  connectionString?: string
  host?: string
  port?: number
  database?: string
  user?: string
  password?: string
  ssl?: boolean
}

export interface ConnectionsListStore {
  connections: SavedConnection[]
  isLoading: boolean
  addConnection: (name: string, credentials: SupabaseCredentials) => void
  removeConnection: (id: string) => void
  updateConnection: (id: string, updates: Partial<SavedConnection>) => void
  recordUsage: (id: string) => void
  loadConnections: () => void
}

/**
 * État du store des sessions récentes
 */
export interface SessionsState {
  sessions: SavedSession[]
  isLoading: boolean
  error: string | null
}

/**
 * Store Zustand pour gérer les sessions récentes
 */
export interface SessionsStore extends SessionsState {
  loadSessions: () => void
  saveSession: (name: string, credentials: SupabaseCredentials) => void
  deleteSession: (sessionId: string) => void
  updateSessionName: (sessionId: string, newName: string) => void
  clearSessions: () => void
  clearError: () => void
}

export interface ConnectionState {
  credentials: SupabaseCredentials | null
  authCredentials: AuthCredentials | null
  isConnected: boolean
  isAuthenticated: boolean // True si l'utilisateur est authentifié (mode anon + login)
  error: string | null
  isLoading: boolean
}

export interface ConnectionStore extends ConnectionState {
  setCredentials: (credentials: SupabaseCredentials) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  disconnect: () => void
  clearError: () => void
  initializeFromStorage: () => void
  checkSession: () => boolean // Vérifie si la session est toujours valide
  updateActivity: () => void // Met à jour le timestamp d'activité
}

export interface ValidationResult {
  isValid: boolean
  error?: string
  keyType?: KeyType // Type de clé détecté
}

export interface ConnectionFormData {
  url: string
  apiKey: string
  rememberMe: boolean
  sessionDuration: string
  jwtSecret?: string
}

export interface LoginFormData {
  email: string
  password: string
}
