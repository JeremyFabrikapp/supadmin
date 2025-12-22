import { useMutation, useQuery } from "@tanstack/react-query"
import { useConnectionStore } from "@supadmin/lib/stores"
import { convertToDatabaseCredentials } from "@supadmin/lib/utils"
import type {
  CreateRpcFunctionRequest,
  CreateRpcFunctionResponse,
  VerifyRpcFunctionRequest,
  VerifyRpcFunctionResponse,
  DeleteRpcFunctionRequest,
  DeleteRpcFunctionResponse,
  ListRpcFunctionsRequest,
  ListRpcFunctionsResponse,
} from "@supadmin/types"

/**
 * Hook to create an RPC function
 * Uses a mutation for automatic creation with password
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
        throw new Error("Connection not configured")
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
        throw new Error(data.error || "Failed to create RPC function")
      }

      return data
    },
  })
}

/**
 * Hook to verify the existence of an RPC function
 * Uses a mutation because it requires credentials for each call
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
        throw new Error("Connection not configured")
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
 * Hook to delete an RPC function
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
        throw new Error("Connection not configured")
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
        throw new Error(data.error || "Failed to delete RPC function")
      }

      return data
    },
  })
}

/**
 * Hook to list all RPC functions
 * Uses useQuery with cache to avoid repeated calls
 */
export function useListRpcFunctions() {
  const { credentials } = useConnectionStore()

  return useQuery<ListRpcFunctionsResponse>({
    queryKey: ["rpc-functions", credentials?.url],
    queryFn: async () => {
      if (!credentials) {
        throw new Error("Connection not configured")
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
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: 1,
  })
}

/**
 * Composite hook to check the status of an RPC function
 * Verifies if a function exists and returns its status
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
      console.error("Error verifying RPC:", error)
      return { exists: false, status: "pending" as const }
    }
  }

  return {
    checkStatus,
    isChecking: isPending,
  }
}
