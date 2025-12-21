import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useConnectionStore } from "../lib/stores/connection-store"
import { createSupabaseClient } from "../lib/supabase/client-factory"
import {
  DataRow,
  SortState,
  PaginationState,
  FilterState,
} from "../types/data.types"
import { toast } from "sonner"

interface UseTableDataProps {
  tableName: string | null
  sort?: SortState | null
  pagination?: PaginationState
  filters?: FilterState[]
}

/**
 * Custom hook to manage table data operations (CRUD).
 * Handles fetching, creating, updating, and deleting rows.
 *
 * @param props - Configuration object
 * @param props.tableName - Name of the table to interact with
 * @param props.sort - Current sort state (column and direction)
 * @param props.pagination - Current pagination state (page index and size)
 * @param props.filters - Array of active filters
 * @returns Object containing data, loading states, and mutation functions
 */
export function useTableData({
  tableName,
  sort,
  pagination = { pageIndex: 0, pageSize: 20 },
  filters = [],
}: UseTableDataProps) {
  const credentials = useConnectionStore(state => state.credentials)
  const queryClient = useQueryClient()

  // 1. Fetch Data
  const query = useQuery({
    queryKey: ["table-data", tableName, pagination, sort, filters],
    queryFn: async () => {
      if (!tableName || !credentials) return { data: [], count: 0 }

      const supabase = createSupabaseClient(credentials)
      let queryBuilder = supabase
        .from(tableName)
        .select("*", { count: "exact" })

      // Pagination
      const from = pagination.pageIndex * pagination.pageSize
      const to = from + pagination.pageSize - 1
      queryBuilder = queryBuilder.range(from, to)

      // Sorting
      if (sort) {
        queryBuilder = queryBuilder.order(sort.column, {
          ascending: sort.direction === "asc",
        })
      }

      // Filtering (basic implementation)
      filters.forEach(filter => {
        switch (filter.operator) {
          case "eq":
            queryBuilder = queryBuilder.eq(filter.column, filter.value)
            break
          case "neq":
            queryBuilder = queryBuilder.neq(filter.column, filter.value)
            break
          case "gt":
            queryBuilder = queryBuilder.gt(filter.column, filter.value)
            break
          case "gte":
            queryBuilder = queryBuilder.gte(filter.column, filter.value)
            break
          case "lt":
            queryBuilder = queryBuilder.lt(filter.column, filter.value)
            break
          case "lte":
            queryBuilder = queryBuilder.lte(filter.column, filter.value)
            break
          case "like":
            queryBuilder = queryBuilder.like(filter.column, filter.value)
            break
          case "ilike":
            queryBuilder = queryBuilder.ilike(filter.column, filter.value)
            break
          // TODO: Add other operators as needed
        }
      })

      const { data, error, count } = await queryBuilder

      if (error) throw error
      return { data: data as DataRow[], count: count || 0 }
    },
    enabled: !!tableName && !!credentials,
  })

  // 2. Create Mutation
  const createMutation = useMutation({
    mutationFn: async (newData: DataRow) => {
      if (!tableName || !credentials) throw new Error("No connection")
      const supabase = createSupabaseClient(credentials)
      const { data, error } = await supabase
        .from(tableName)
        .insert(newData)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["table-data", tableName] })
      toast.success("Enregistrement créé avec succès")
    },
    onError: (error: any) => {
      toast.error(`Erreur de création: ${error.message}`)
    },
  })

  // 3. Update Mutation
  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
      pkColumn = "id",
    }: {
      id: string | number
      data: Partial<DataRow>
      pkColumn?: string
    }) => {
      if (!tableName || !credentials) throw new Error("No connection")
      const supabase = createSupabaseClient(credentials)
      const { data: updated, error } = await supabase
        .from(tableName)
        .update(data)
        .eq(pkColumn, id)
        .select()
        .single()

      if (error) throw error
      return updated
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["table-data", tableName] })
      toast.success("Enregistrement mis à jour")
    },
    onError: (error: any) => {
      toast.error(`Erreur de mise à jour: ${error.message}`)
    },
  })

  // 4. Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async ({
      id,
      pkColumn = "id",
    }: {
      id: string | number
      pkColumn?: string
    }) => {
      if (!tableName || !credentials) throw new Error("No connection")
      const supabase = createSupabaseClient(credentials)
      const { error } = await supabase.from(tableName).delete().eq(pkColumn, id)

      if (error) throw error
      return id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["table-data", tableName] })
      toast.success("Enregistrement supprimé")
    },
    onError: (error: any) => {
      toast.error(`Erreur de suppression: ${error.message}`)
    },
  })

  return {
    data: query.data?.data || [],
    totalCount: query.data?.count || 0,
    isLoading: query.isLoading,
    error: query.error,
    createRow: createMutation.mutateAsync,
    updateRow: updateMutation.mutateAsync,
    deleteRow: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  }
}
