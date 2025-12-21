import { useMutation, useQuery } from "@tanstack/react-query"
import { useConnectionStore } from "../lib/stores/connection-store"
import { convertToDatabaseCredentials } from "../lib/utils/database-credentials"
import type {
  CreateRpcFunctionRequest,
  CreateRpcFunctionResponse,
  VerifyRpcFunctionRequest,
  VerifyRpcFunctionResponse,
  DeleteRpcFunctionRequest,
  DeleteRpcFunctionResponse,
  ListRpcFunctionsRequest,
  ListRpcFunctionsResponse,
} from "../types/rpc-api"

/**
 * Hook pour créer une fonction RPC
 * Utilise une mutation pour la création automatique avec password
 */
export function useCreateRpcFunction() {
  const { credentials } = useConnectionStore()

  return useMutation<
    CreateRpcFunctionResponse,
    Error,
    { panelId: string; query: string }
  >({
    mutationFn: async ({ panelId, query }) => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)

      const body: CreateRpcFunctionRequest = {
        panelId,
        query,
        credentials: dbCredentials,
      }

      const response = await fetch("/api/create-rpc-function", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data: CreateRpcFunctionResponse = await response.json()

      if (!data.success) {
        throw new Error(data.error || "Échec de création de la fonction RPC")
      }

      return data
    },
  })
}

/**
 * Hook pour vérifier l'existence d'une fonction RPC
 * Utilise une mutation car nécessite credentials à chaque appel
 */
export function useVerifyRpcFunction() {
  const { credentials } = useConnectionStore()

  return useMutation<
    VerifyRpcFunctionResponse,
    Error,
    { functionName: string }
  >({
    mutationFn: async ({ functionName }) => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)

      const body: VerifyRpcFunctionRequest = {
        functionName,
        credentials: dbCredentials,
      }

      const response = await fetch("/api/verify-rpc-function", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data: VerifyRpcFunctionResponse = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      return data
    },
  })
}

/**
 * Hook pour supprimer une fonction RPC
 */
export function useDeleteRpcFunction() {
  const { credentials } = useConnectionStore()

  return useMutation<
    DeleteRpcFunctionResponse,
    Error,
    { functionName: string }
  >({
    mutationFn: async ({ functionName }) => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)

      const body: DeleteRpcFunctionRequest = {
        functionName,
        credentials: dbCredentials,
      }

      const response = await fetch("/api/delete-rpc-function", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data: DeleteRpcFunctionResponse = await response.json()

      if (!data.success) {
        throw new Error(data.error || "Échec de suppression de la fonction RPC")
      }

      return data
    },
  })
}

/**
 * Hook pour lister toutes les fonctions RPC
 * Utilise useQuery avec cache pour éviter les appels répétés
 */
export function useListRpcFunctions() {
  const { credentials } = useConnectionStore()

  return useQuery<ListRpcFunctionsResponse>({
    queryKey: ["rpc-functions", credentials?.url],
    queryFn: async () => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)

      const body: ListRpcFunctionsRequest = {
        credentials: dbCredentials,
      }

      const response = await fetch("/api/list-rpc-functions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data: ListRpcFunctionsResponse = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      return data
    },
    enabled: !!credentials,
    staleTime: 5 * 60 * 1000, // Cache pendant 5 minutes
    retry: 1,
  })
}

/**
 * Hook composé pour vérifier le statut d'une fonction RPC
 * Vérifie si une fonction existe et retourne son statut
 */
export function useRpcFunctionStatus(functionName: string | undefined) {
  const { mutateAsync: verifyFunction, isPending } = useVerifyRpcFunction()

  const checkStatus = async () => {
    if (!functionName) {
      return { exists: false, status: "pending" as const }
    }

    try {
      const result = await verifyFunction({ functionName })
      return {
        exists: result.exists,
        status: result.exists ? ("created" as const) : ("pending" as const),
      }
    } catch (error) {
      console.error("Erreur vérification RPC:", error)
      return { exists: false, status: "pending" as const }
    }
  }

  return {
    checkStatus,
    isChecking: isPending,
  }
}
