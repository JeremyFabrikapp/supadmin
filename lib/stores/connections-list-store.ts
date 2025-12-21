/**
 * Zustand Store for managing the list of saved connections.
 * This stores the "Project Config" globally.
 */

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type {
  ConnectionsListStore,
  SavedConnection,
  SupabaseCredentials,
} from "../../types/connection.types"

export const useConnectionsListStore = create<ConnectionsListStore>()(
  persist(
    (set, get) => ({
      connections: [],
      isLoading: false,

      loadConnections: () => {
        // With persist middleware, this might be redundant or used for explicit rehydration
        // For now, we rely on persist to hydrate initial state
      },

      addConnection: (name: string, credentials: SupabaseCredentials) => {
        const newConnection: SavedConnection = {
          id: crypto.randomUUID(),
          name,
          credentials,
          createdAt: Date.now(),
          lastUsedAt: Date.now(),
        }

        set(state => ({
          connections: [...state.connections, newConnection],
        }))
      },

      removeConnection: (id: string) => {
        set(state => ({
          connections: state.connections.filter(c => c.id !== id),
        }))
      },

      updateConnection: (id: string, updates: Partial<SavedConnection>) => {
        set(state => ({
          connections: state.connections.map(c =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }))
      },

      recordUsage: (id: string) => {
        set(state => ({
          connections: state.connections.map(c =>
            c.id === id ? { ...c, lastUsedAt: Date.now() } : c
          ),
        }))
      },
    }),
    {
      name: "db-dashboard-connections", // Unique name for localStorage key
      partialize: state => ({ connections: state.connections }), // Only persist connections list
    }
  )
)
