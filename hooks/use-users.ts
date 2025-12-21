/**
 * Hook pour récupérer les utilisateurs Supabase via l'Admin API
 * Nécessite une service_role key
 */

import { useEffect, useState } from "react"
import { useConnectionStore } from "../lib/stores/connection-store"
import { getSupabaseClient } from "../lib/supabase/client-factory"

export interface SupabaseUser {
  id: string
  email?: string
  phone?: string
  created_at: string
  last_sign_in_at?: string
  email_confirmed_at?: string
  phone_confirmed_at?: string
  role?: string
  app_metadata: Record<string, any>
  user_metadata: Record<string, any>
}

interface UseUsersResult {
  users: SupabaseUser[]
  total: number
  isLoading: boolean
  error: string | null
  refetch: () => void
  hasPermission: boolean
  page: number
  setPage: (page: number) => void
  perPage: number
  setPerPage: (perPage: number) => void
}

export function useUsers(): UseUsersResult {
  const { credentials } = useConnectionStore()
  const [users, setUsers] = useState<SupabaseUser[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasPermission, setHasPermission] = useState(false)
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(50)

  const fetchUsers = async () => {
    if (!credentials) {
      setError("Aucune connexion établie")
      return
    }

    // Vérifier si on a une service_role key
    if (credentials.keyType !== "service_role") {
      setHasPermission(false)
      setError("Cette fonctionnalité nécessite une clé service_role")
      return
    }

    setHasPermission(true)
    setIsLoading(true)
    setError(null)

    try {
      const client = getSupabaseClient()
      if (!client) {
        throw new Error("Client Supabase non initialisé")
      }

      // Utiliser l'Admin API pour lister les utilisateurs
      const { data, error: fetchError } = await client.auth.admin.listUsers({
        page,
        perPage,
      })

      if (fetchError) {
        throw new Error(
          `Erreur lors de la récupération des utilisateurs: ${fetchError.message}`
        )
      }

      setUsers(data.users as SupabaseUser[])
      setTotal(data.total || 0)
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erreur inconnue"
      setError(errorMessage)
      console.error("Erreur lors de la récupération des utilisateurs:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [credentials, page, perPage])

  return {
    users,
    total,
    isLoading,
    error,
    refetch: fetchUsers,
    hasPermission,
    page,
    setPage,
    perPage,
    setPerPage,
  }
}
