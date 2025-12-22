import { create } from "zustand"
export type DataSourceType = "view" | "function" | "query"

export interface SavedQuery {
  id: string
  name: string
  description?: string
  query: string
  createdAt: number
  lastUsedAt?: number
  usageCount: number
}

export interface DataSource {
  type: DataSourceType
  name: string
  description?: string
  // For views and functions, this comes from the database
  isFromDatabase?: boolean
  // For saved queries
  savedQuery?: SavedQuery
}

interface DataSourcesStore {
  // Saved queries stored locally
  savedQueries: SavedQuery[]

  // Set all saved queries (for loading from project storage)
  setSavedQueries: (queries: SavedQuery[]) => void

  // Add a new saved query
  saveQuery: (query: string, name: string, description?: string) => SavedQuery

  // Update saved query
  updateQuery: (id: string, updates: Partial<SavedQuery>) => void

  // Delete saved query
  deleteQuery: (id: string) => void

  // Track query usage
  trackQueryUsage: (id: string) => void

  // Get all data sources (views, functions, queries)
  getAllDataSources: (views: any[], functions: any[]) => DataSource[]

  // Project management
  setProjectId: (projectId: string) => void
}

// Global store instance
let currentDataSourcesProjectId: string | null = null

export const useDataSourcesStore = create<DataSourcesStore>()((set, get) => ({
  savedQueries: [],

  setSavedQueries: queries => set({ savedQueries: queries }),

  saveQuery: (query, name, description) => {
    const newQuery: SavedQuery = {
      id: crypto.randomUUID(),
      name,
      description,
      query,
      createdAt: Date.now(),
      usageCount: 0,
    }

    set(state => ({
      savedQueries: [...state.savedQueries, newQuery],
    }))

    return newQuery
  },

  updateQuery: (id, updates) => {
    set(state => ({
      savedQueries: state.savedQueries.map(q =>
        q.id === id ? { ...q, ...updates } : q
      ),
    }))
  },

  deleteQuery: id => {
    set(state => ({
      savedQueries: state.savedQueries.filter(q => q.id !== id),
    }))
  },

  trackQueryUsage: id => {
    set(state => ({
      savedQueries: state.savedQueries.map(q =>
        q.id === id
          ? { ...q, lastUsedAt: Date.now(), usageCount: q.usageCount + 1 }
          : q
      ),
    }))
  },

  getAllDataSources: (views, functions) => {
    const state = get()
    const sources: DataSource[] = []

    // Add views
    views.forEach(view => {
      sources.push({
        type: "view",
        name: view.name,
        description: view.description,
        isFromDatabase: true,
      })
    })

    // Add functions
    functions.forEach(func => {
      sources.push({
        type: "function",
        name: func.name,
        description: func.description,
        isFromDatabase: true,
      })
    })

    // Add saved queries
    state.savedQueries.forEach(query => {
      sources.push({
        type: "query",
        name: query.name,
        description: query.description,
        savedQuery: query,
      })
    })

    return sources
  },

  setProjectId: (projectId: string) => {
    currentDataSourcesProjectId = projectId
  },
}))

/**
 * Hook to use data sources store with project awareness
 */
export function useProjectDataSourcesStore(projectId?: string) {
  const store = useDataSourcesStore()

  // Update project ID when it changes
  if (projectId && projectId !== currentDataSourcesProjectId) {
    store.setProjectId(projectId)
  }

  return store
}
