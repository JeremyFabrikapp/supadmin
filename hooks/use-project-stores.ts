/**
 * Project-aware hooks for stores that need to be isolated by project
 */

import { useProject } from "@/lib/contexts/project-context"
import { useQueryStore, type QueryHistoryItem } from "@/lib/stores/query-store"
import {
  useDataSourcesStore,
  type SavedQuery,
  type DataSource,
} from "@/lib/stores/data-sources-store"
import { useEffect, useCallback } from "react"

/**
 * Hook for project-aware query history
 */
export function useProjectQueryHistory() {
  const { projectStorage, isProjectReady } = useProject()
  const queryStore = useQueryStore()

  // Load project-specific data when ready
  useEffect(() => {
    if (!isProjectReady || !projectStorage) return

    try {
      const projectHistory = projectStorage.getItem("query-history", {
        fallbackToGlobal: true,
      })
      if (projectHistory) {
        const parsedHistory: QueryHistoryItem[] = JSON.parse(projectHistory)
        // Replace the store history with project-specific data
        queryStore.setHistory(parsedHistory)
      }
    } catch (error) {
      console.error("Failed to load project query history:", error)
    }
  }, [projectStorage, isProjectReady])

  // Save to project storage when history changes
  const saveToProject = useCallback(
    (history: QueryHistoryItem[]) => {
      if (!projectStorage) return
      try {
        projectStorage.setItem("query-history", JSON.stringify(history))
      } catch (error) {
        console.error("Failed to save query history to project:", error)
      }
    },
    [projectStorage]
  )

  // Enhanced store methods that save to project storage
  const addToHistory = useCallback(
    (query: string) => {
      queryStore.addToHistory(query)
      // Save updated history to project storage
      const currentHistory = queryStore.history
      saveToProject(currentHistory)
    },
    [queryStore, saveToProject]
  )

  const removeFromHistory = useCallback(
    (id: string) => {
      queryStore.removeFromHistory(id)
      saveToProject(queryStore.history)
    },
    [queryStore, saveToProject]
  )

  const clearHistory = useCallback(() => {
    queryStore.clearHistory()
    if (projectStorage) {
      projectStorage.removeItem("query-history")
    }
  }, [queryStore, projectStorage])

  const toggleFavorite = useCallback(
    (id: string) => {
      queryStore.toggleFavorite(id)
      saveToProject(queryStore.history)
    },
    [queryStore, saveToProject]
  )

  const renameQuery = useCallback(
    (id: string, name: string) => {
      queryStore.renameQuery(id, name)
      saveToProject(queryStore.history)
    },
    [queryStore, saveToProject]
  )

  return {
    history: queryStore.history,
    addToHistory,
    removeFromHistory,
    clearHistory,
    toggleFavorite,
    renameQuery,
    isReady: isProjectReady,
  }
}

/**
 * Hook for project-aware data sources (saved queries)
 */
export function useProjectDataSources() {
  const { projectStorage, isProjectReady } = useProject()
  const dataSourcesStore = useDataSourcesStore()

  // Load project-specific data when ready
  useEffect(() => {
    if (!isProjectReady || !projectStorage) return

    try {
      const projectQueries = projectStorage.getItem("data-sources", {
        fallbackToGlobal: true,
      })
      if (projectQueries) {
        const parsedData = JSON.parse(projectQueries)
        // Update the store with project-specific saved queries
        if (parsedData.savedQueries) {
          dataSourcesStore.setSavedQueries(parsedData.savedQueries)
        }
      }
    } catch (error) {
      console.error("Failed to load project data sources:", error)
    }
  }, [projectStorage, isProjectReady])

  // Save to project storage when data changes
  const saveToProject = useCallback(
    (savedQueries: SavedQuery[]) => {
      if (!projectStorage) return
      try {
        projectStorage.setItem("data-sources", JSON.stringify({ savedQueries }))
      } catch (error) {
        console.error("Failed to save data sources to project:", error)
      }
    },
    [projectStorage]
  )

  // Enhanced store methods
  const saveQuery = useCallback(
    (query: string, name: string, description?: string) => {
      const newQuery = dataSourcesStore.saveQuery(query, name, description)
      saveToProject(dataSourcesStore.savedQueries)
      return newQuery
    },
    [dataSourcesStore, saveToProject]
  )

  const updateQuery = useCallback(
    (id: string, updates: Partial<SavedQuery>) => {
      dataSourcesStore.updateQuery(id, updates)
      saveToProject(dataSourcesStore.savedQueries)
    },
    [dataSourcesStore, saveToProject]
  )

  const deleteQuery = useCallback(
    (id: string) => {
      dataSourcesStore.deleteQuery(id)
      saveToProject(dataSourcesStore.savedQueries)
    },
    [dataSourcesStore, saveToProject]
  )

  const trackQueryUsage = useCallback(
    (id: string) => {
      dataSourcesStore.trackQueryUsage(id)
      saveToProject(dataSourcesStore.savedQueries)
    },
    [dataSourcesStore, saveToProject]
  )

  return {
    savedQueries: dataSourcesStore.savedQueries,
    saveQuery,
    updateQuery,
    deleteQuery,
    trackQueryUsage,
    getAllDataSources: dataSourcesStore.getAllDataSources,
    isReady: isProjectReady,
  }
}

/**
 * Hook for project-aware panel storage
 * This is used in the panels page instead of direct localStorage
 */
export function useProjectPanels() {
  const { projectStorage, isProjectReady } = useProject()

  const getPanels = useCallback(async () => {
    if (!projectStorage) return []

    try {
      const panelsData = projectStorage.getItem("panels", {
        fallbackToGlobal: true,
      })
      return panelsData ? JSON.parse(panelsData) : []
    } catch (error) {
      console.error("Failed to load panels:", error)
      return []
    }
  }, [projectStorage])

  const savePanels = useCallback(
    (panels: any[]) => {
      if (!projectStorage) return

      try {
        projectStorage.setItem("panels", JSON.stringify(panels))
      } catch (error) {
        console.error("Failed to save panels:", error)
        throw error
      }
    },
    [projectStorage]
  )

  const clearPanels = useCallback(() => {
    if (!projectStorage) return

    try {
      projectStorage.removeItem("panels")
    } catch (error) {
      console.error("Failed to clear panels:", error)
    }
  }, [projectStorage])

  return {
    getPanels,
    savePanels,
    clearPanels,
    isReady: isProjectReady,
  }
}
