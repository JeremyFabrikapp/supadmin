import { useMutation, useQuery } from "@tanstack/react-query"
import { useConnectionStore } from "@/lib/stores/connection-store"
import { convertToDatabaseCredentials } from "@/lib/utils/database-credentials"
import type {
  CreateViewRequest,
  CreateViewResponse,
  VerifyViewRequest,
  VerifyViewResponse,
  DeleteViewRequest,
  DeleteViewResponse,
  ListViewsRequest,
  ListViewsResponse,
} from "@/types/views-api"

/**
 * Hook pour créer une vue SQL
 */
export function useCreateView() {
  const { credentials } = useConnectionStore()

  return useMutation<
    CreateViewResponse,
    Error,
    { viewName: string; query: string; description?: string; force?: boolean }
  >({
    mutationFn: async ({ viewName, query, description, force }) => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)

      const body: CreateViewRequest = {
        viewName,
        query,
        description,
        credentials: dbCredentials,
        force,
      }

      const response = await fetch("/api/create-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data: CreateViewResponse = await response.json()

      if (!data.success) {
        throw new Error(data.error || "Échec de création de la vue")
      }

      return data
    },
  })
}

/**
 * Hook pour vérifier l'existence d'une vue
 */
export function useVerifyView() {
  const { credentials } = useConnectionStore()

  return useMutation<VerifyViewResponse, Error, { viewName: string }>({
    mutationFn: async ({ viewName }) => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)

      const body: VerifyViewRequest = {
        viewName,
        credentials: dbCredentials,
      }

      const response = await fetch("/api/verify-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data: VerifyViewResponse = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      return data
    },
  })
}

/**
 * Hook pour supprimer une vue
 */
export function useDeleteView() {
  const { credentials } = useConnectionStore()

  return useMutation<DeleteViewResponse, Error, { viewName: string }>({
    mutationFn: async ({ viewName }) => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)

      const body: DeleteViewRequest = {
        viewName,
        credentials: dbCredentials,
      }

      const response = await fetch("/api/delete-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data: DeleteViewResponse = await response.json()

      if (!data.success) {
        throw new Error(data.error || "Échec de suppression de la vue")
      }

      return data
    },
  })
}

/**
 * Hook pour lister toutes les vues
 */
export function useListViews() {
  const { credentials } = useConnectionStore()

  return useQuery<ListViewsResponse>({
    queryKey: ["views", credentials?.url],
    queryFn: async () => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)

      const body: ListViewsRequest = {
        credentials: dbCredentials,
      }

      const response = await fetch("/api/list-views", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const data: ListViewsResponse = await response.json()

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
 * Hook pour créer plusieurs vues en batch
 */
export function useCreateBatchViews() {
  const { credentials } = useConnectionStore()

  return useMutation<
    { success: boolean; created: string[]; failed: string[]; errors: any[] },
    Error,
    Array<{ viewName: string; query: string; description?: string }>
  >({
    mutationFn: async views => {
      if (!credentials) {
        throw new Error("Connexion non configurée")
      }

      const dbCredentials = convertToDatabaseCredentials(credentials)
      const created: string[] = []
      const failed: string[] = []
      const errors: any[] = []

      for (const view of views) {
        try {
          const body: CreateViewRequest = {
            viewName: view.viewName,
            query: view.query,
            description: view.description,
            credentials: dbCredentials,
          }

          const response = await fetch("/api/create-view", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          })

          const data: CreateViewResponse = await response.json()

          if (data.success) {
            created.push(view.viewName)
          } else {
            failed.push(view.viewName)
            errors.push({ view: view.viewName, error: data.error })
          }
        } catch (error) {
          failed.push(view.viewName)
          errors.push({
            view: view.viewName,
            error: error instanceof Error ? error.message : "Erreur inconnue",
          })
        }
      }

      return {
        success: failed.length === 0,
        created,
        failed,
        errors,
      }
    },
  })
}
