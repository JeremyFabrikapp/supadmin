/**
 * Types pour l'API de gestion des vues SQL
 */

import type { DatabaseCredentials } from "./connection.types"

// Types pour la création de vue
export interface CreateViewRequest {
  viewName: string
  query: string
  description?: string
  credentials: DatabaseCredentials
  force?: boolean
}

export interface CreateViewResponse {
  success: boolean
  viewName?: string
  error?: string
}

// Types pour la vérification de vue
export interface VerifyViewRequest {
  viewName: string
  credentials: DatabaseCredentials
}

export interface VerifyViewResponse {
  exists: boolean
  viewName?: string
  error?: string
}

// Types pour la suppression de vue
export interface DeleteViewRequest {
  viewName: string
  credentials: DatabaseCredentials
}

export interface DeleteViewResponse {
  success: boolean
  error?: string
}

// Types pour lister les vues
export interface ListViewsRequest {
  credentials: DatabaseCredentials
}

export interface DatabaseView {
  name: string
  description?: string
  createdAt?: string
  rls_enabled: boolean
  rls_forced: boolean
  policy_count: number
  security_invoker: boolean
  policies_sql?: string | null
}

export type View = DatabaseView

export interface ListViewsResponse {
  views: DatabaseView[]
  error?: string
}
