import { create } from "zustand"

interface NavigationState {
  selectedTable: string | null
  setSelectedTable: (tableName: string | null) => void
}

export const useNavigationStore = create<NavigationState>(set => ({
  selectedTable: null,
  setSelectedTable: tableName => set({ selectedTable: tableName }),
}))
