/**
 * Types pour les API Routes RPC
 */

import type { DatabaseCredentials } from "./connection.types"

/**
 * Requête pour créer une fonction RPC
 */
export interface CreateRpcFunctionRequest {
  panelId: string
  query: string
  credentials: DatabaseCredentials
}

/**
 * Réponse de création de fonction RPC
 */
export interface CreateRpcFunctionResponse {
  success: boolean
  functionName: string
  hash: string
  message?: string
  error?: string
  alreadyExists?: boolean // Indique si la fonction existait déjà
}

/**
 * Requête pour vérifier une fonction RPC
 */
export interface VerifyRpcFunctionRequest {
  functionName: string
  credentials: DatabaseCredentials
}

/**
 * Réponse de vérification de fonction RPC
 */
export interface VerifyRpcFunctionResponse {
  exists: boolean
  functionName: string
  error?: string
}

/**
 * Requête pour supprimer une fonction RPC
 */
export interface DeleteRpcFunctionRequest {
  functionName: string
  credentials: DatabaseCredentials
}

/**
 * Réponse de suppression de fonction RPC
 */
export interface DeleteRpcFunctionResponse {
  success: boolean
  functionName: string
  message?: string
  error?: string
}

/**
 * Requête pour lister les fonctions RPC
 */
export interface ListRpcFunctionsRequest {
  credentials: DatabaseCredentials
}

/**
 * Information sur une fonction RPC
 */
export interface RpcFunctionInfo {
  name: string
  createdAt?: string
}

export type RpcFunction = RpcFunctionInfo

/**
 * Réponse de listage des fonctions RPC
 */
export interface ListRpcFunctionsResponse {
  functions: RpcFunctionInfo[]
  count: number
  error?: string
}

/**
 * Erreur API standardisée
 */
export interface ApiErrorResponse {
  error: string
  details?: string
  code?: string
}
