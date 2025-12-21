"use client"

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react"
import { useConnectionStore } from "../stores/connection-store"
import { DatabaseCredentials } from "@supadmin/types"
import {
  ProjectStorage,
  generateProjectId,
  autoMigrateLegacyData,
  type MigrationResult,
} from "../utils/project-storage"
import { convertToDatabaseCredentials } from "../utils/database-credentials"
import { toast } from "sonner"

interface ProjectContextValue {
  projectId: string | null
  projectStorage: ProjectStorage | null
  isProjectReady: boolean
  migrationResult: MigrationResult | null
  switchProject: (credentials: DatabaseCredentials) => void
  clearCurrentProject: () => void
}

const ProjectContext = createContext<ProjectContextValue | undefined>(undefined)

interface ProjectProviderProps {
  children: React.ReactNode
}

export function ProjectProvider({ children }: ProjectProviderProps) {
  const { credentials, isConnected } = useConnectionStore()
  const [projectId, setProjectId] = useState<string | null>(null)
  const [projectStorage, setProjectStorage] = useState<ProjectStorage | null>(
    null
  )
  const [isProjectReady, setIsProjectReady] = useState(false)
  const [migrationResult, setMigrationResult] =
    useState<MigrationResult | null>(null)

  // Initialize project when credentials change
  useEffect(() => {
    if (!credentials || !isConnected) {
      setProjectId(null)
      setProjectStorage(null)
      setIsProjectReady(false)
      setIsProjectReady(false)
      setMigrationResult(null)
      return
    }

    try {
      const dbCredentials = convertToDatabaseCredentials(credentials)
      // Ensure all required fields are present for generateProjectId
      if (
        !dbCredentials.host ||
        !dbCredentials.database ||
        !dbCredentials.user
      ) {
        console.error("Invalid database credentials: missing required fields")
        return
      }

      // Create validated credentials object
      const validCredentials = {
        host: dbCredentials.host,
        database: dbCredentials.database,
        user: dbCredentials.user,
        port: dbCredentials.port || 5432,
      }

      const newProjectId = generateProjectId(validCredentials)
      const newProjectStorage = new ProjectStorage(newProjectId)

      // Always update projectStorage if it's different (not just when projectId changes)
      setProjectId(newProjectId)
      setProjectStorage(newProjectStorage)

      // Perform auto-migration only if project actually changed
      if (newProjectId !== projectId) {
        console.log(
          `[ProjectContext] Switching project from ${projectId} to ${newProjectId}`
        )

        const migration = autoMigrateLegacyData(validCredentials)
        setMigrationResult(migration)

        // Show migration notification if data was migrated
        if (migration?.migrated.length) {
          toast.success(
            `Migrated ${migration.migrated.length} data items to project workspace`,
            {
              description: `Items: ${migration.migrated.join(", ")}`,
              duration: 5000,
            }
          )
        }

        // Show any migration errors
        if (migration?.errors.length) {
          console.error("Migration errors:", migration.errors)
          toast.error(
            `Migration completed with ${migration.errors.length} errors`
          )
        }
      }

      setIsProjectReady(true)
    } catch (error) {
      console.error("Failed to initialize project context:", error)
      setIsProjectReady(false)
      toast.error("Failed to initialize project workspace")
    }
  }, [credentials, isConnected])

  const switchProject = useCallback((newCredentials: DatabaseCredentials) => {
    const newProjectId = generateProjectId(newCredentials)
    const newProjectStorage = new ProjectStorage(newProjectId)

    setProjectId(newProjectId)
    setProjectStorage(newProjectStorage)

    // Perform migration for new project
    const migration = autoMigrateLegacyData(newCredentials)
    setMigrationResult(migration)

    if (migration?.migrated.length) {
      toast.success(
        `Switched to project and migrated ${migration.migrated.length} items`
      )
    }
  }, [])

  const clearCurrentProject = useCallback(() => {
    if (projectStorage) {
      try {
        projectStorage.clearProject()
        toast.success("Project workspace cleared")
      } catch (error) {
        console.error("Failed to clear project:", error)
        toast.error("Failed to clear project workspace")
      }
    }
  }, [projectStorage])

  const contextValue: ProjectContextValue = {
    projectId,
    projectStorage,
    isProjectReady,
    migrationResult,
    switchProject,
    clearCurrentProject,
  }

  return (
    <ProjectContext.Provider value={contextValue}>
      {children}
    </ProjectContext.Provider>
  )
}

/**
 * Hook to use project context
 */
export function useProject() {
  const context = useContext(ProjectContext)
  if (context === undefined) {
    throw new Error("useProject must be used within a ProjectProvider")
  }
  return context
}

/**
 * Hook to use project storage directly
 */
export function useProjectStorage() {
  const { projectStorage, isProjectReady } = useProject()

  if (!isProjectReady || !projectStorage) {
    throw new Error(
      "Project storage not ready. Ensure you are authenticated and connected to a database."
    )
  }

  return projectStorage
}

/**
 * Hook for project-aware data persistence
 */
export function useProjectData<T>(
  key: string,
  defaultValue: T,
  options: {
    serialize?: (value: T) => string
    deserialize?: (value: string) => T
  } = {}
) {
  const { projectStorage, isProjectReady } = useProject()
  const [data, setData] = useState<T>(defaultValue)
  const [isLoaded, setIsLoaded] = useState(false)

  // Store functions in refs to avoid dependency issues
  const serializeRef = useRef(options.serialize || JSON.stringify)
  const deserializeRef = useRef(options.deserialize || JSON.parse)

  // Update refs when options change
  serializeRef.current = options.serialize || JSON.stringify
  deserializeRef.current = options.deserialize || JSON.parse

  // Load data when project is ready
  useEffect(() => {
    if (!isProjectReady || !projectStorage) {
      setIsLoaded(true)
      return
    }

    try {
      const storedValue = projectStorage.getItem(key, {
        fallbackToGlobal: true,
      })
      if (storedValue) {
        const parsedValue = deserializeRef.current(storedValue)
        setData(parsedValue)
      }
    } catch (error) {
      console.error(`Failed to load project data for key "${key}":`, error)
    } finally {
      setIsLoaded(true)
    }
  }, [key, projectStorage, isProjectReady])

  // Save data function
  const saveData = useCallback(
    (newData: T) => {
      if (!projectStorage) return

      try {
        const serializedData = serializeRef.current(newData)
        projectStorage.setItem(key, serializedData)
        setData(newData)
      } catch (error) {
        console.error(`Failed to save project data for key "${key}":`, error)
        toast.error("Failed to save data")
      }
    },
    [key, projectStorage]
  )

  // Remove data function
  const removeData = useCallback(() => {
    if (!projectStorage) return

    try {
      projectStorage.removeItem(key)
      setData(defaultValue)
    } catch (error) {
      console.error(`Failed to remove project data for key "${key}":`, error)
      toast.error("Failed to remove data")
    }
  }, [key, projectStorage, defaultValue])

  return {
    data,
    setData: saveData,
    removeData,
    isLoaded,
    isReady: isProjectReady && isLoaded,
  }
}
