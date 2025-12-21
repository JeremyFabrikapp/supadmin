import { create } from "zustand"
import { QueryHistoryItem } from "../../types/query.types"
import { generateProjectId } from "../utils/project-storage"

// Re-export the type
export type { QueryHistoryItem }

interface QueryStore {
  history: QueryHistoryItem[]
  setHistory: (history: QueryHistoryItem[]) => void
  addToHistory: (query: string) => void
  removeFromHistory: (id: string) => void
  clearHistory: () => void
  toggleFavorite: (id: string) => void
  renameQuery: (id: string, name: string) => void
  // Project management
  setProjectId: (projectId: string) => void
}

// Global store instance
let currentProjectId: string | null = null

export const useQueryStore = create<QueryStore>()(set => ({
  history: [],
  setHistory: history => set({ history }),
  addToHistory: query =>
    set(state => {
      // Remove duplicate if exists (move to top)
      const filteredHistory = state.history.filter(item => item.query !== query)

      const newItem: QueryHistoryItem = {
        id: crypto.randomUUID(),
        query,
        timestamp: Date.now(),
        favorite: false,
      }

      // Keep only last 50 items
      const newHistory = [newItem, ...filteredHistory].slice(0, 50)

      return { history: newHistory }
    }),
  removeFromHistory: id =>
    set(state => ({
      history: state.history.filter(item => item.id !== id),
    })),
  clearHistory: () => set({ history: [] }),
  toggleFavorite: id =>
    set(state => ({
      history: state.history.map(item =>
        item.id === id ? { ...item, favorite: !item.favorite } : item
      ),
    })),
  renameQuery: (id, name) =>
    set(state => ({
      history: state.history.map(item =>
        item.id === id ? { ...item, name } : item
      ),
    })),
  setProjectId: (projectId: string) => {
    currentProjectId = projectId
  },
}))

/**
 * Hook to use query store with project awareness
 */
export function useProjectQueryStore(projectId?: string) {
  const store = useQueryStore()

  // Update project ID when it changes
  if (projectId && projectId !== currentProjectId) {
    store.setProjectId(projectId)
  }

  return store
}
