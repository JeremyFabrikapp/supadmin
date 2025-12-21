/**
 * Project-aware localStorage utility for organizing data by database connection
 * Prevents data conflicts when switching between different databases/projects
 */

export interface DatabaseCredentials {
  host: string
  port?: number
  database: string
  user: string
}

export interface ProjectStorageOptions {
  fallbackToGlobal?: boolean
  migrateFromGlobal?: boolean
}

/**
 * Generate a unique project ID from database connection details
 */
export function generateProjectId(credentials: DatabaseCredentials): string {
  const identifier = `${credentials.host}:${credentials.port || 5432}:${credentials.database}`
  return btoa(identifier).replace(/[/+=]/g, "-")
}

/**
 * Get project-specific storage key
 */
export function getProjectStorageKey(projectId: string, key: string): string {
  return `db-dashboard:${projectId}:${key}`
}

/**
 * Project-aware storage utility
 */
export class ProjectStorage {
  constructor(private projectId: string) {}

  /**
   * Get item from project-specific storage
   */
  getItem(key: string, options: ProjectStorageOptions = {}): string | null {
    const projectKey = getProjectStorageKey(this.projectId, key)
    let value = localStorage.getItem(projectKey)

    // Fallback to global key if enabled and no project-specific value found
    if (!value && options.fallbackToGlobal) {
      value = localStorage.getItem(key)
    }

    return value
  }

  /**
   * Set item in project-specific storage
   */
  setItem(key: string, value: string): void {
    const projectKey = getProjectStorageKey(this.projectId, key)
    localStorage.setItem(projectKey, value)
  }

  /**
   * Remove item from project-specific storage
   */
  removeItem(key: string): void {
    const projectKey = getProjectStorageKey(this.projectId, key)
    localStorage.removeItem(projectKey)
  }

  /**
   * Check if project-specific key exists
   */
  hasItem(key: string): boolean {
    const projectKey = getProjectStorageKey(this.projectId, key)
    return localStorage.getItem(projectKey) !== null
  }

  /**
   * Get all keys for this project
   */
  getProjectKeys(): string[] {
    const prefix = `db-dashboard:${this.projectId}:`
    const keys: string[] = []

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith(prefix)) {
        // Return the original key without project prefix
        keys.push(key.substring(prefix.length))
      }
    }

    return keys
  }

  /**
   * Clear all data for this project
   */
  clearProject(): void {
    const prefix = `db-dashboard:${this.projectId}:`
    const keysToRemove: string[] = []

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith(prefix)) {
        keysToRemove.push(key)
      }
    }

    keysToRemove.forEach(key => localStorage.removeItem(key))
  }

  /**
   * Migrate data from global key to project-specific key
   */
  migrateFromGlobal(key: string): boolean {
    const globalValue = localStorage.getItem(key)
    if (globalValue && !this.hasItem(key)) {
      this.setItem(key, globalValue)
      return true
    }
    return false
  }
}

/**
 * Migration utilities
 */
export class ProjectMigration {
  /**
   * Check if legacy (global) data exists for given keys
   */
  static hasLegacyData(keys: string[]): boolean {
    return keys.some(key => localStorage.getItem(key) !== null)
  }

  /**
   * Migrate legacy data to project-specific storage
   */
  static migrateLegacyData(projectId: string, keys: string[]): MigrationResult {
    const storage = new ProjectStorage(projectId)
    const results: MigrationResult = {
      migrated: [],
      skipped: [],
      errors: [],
    }

    keys.forEach(key => {
      try {
        if (storage.migrateFromGlobal(key)) {
          results.migrated.push(key)
        } else {
          results.skipped.push(key)
        }
      } catch (error) {
        results.errors.push({
          key,
          error: error instanceof Error ? error.message : "Unknown error",
        })
      }
    })

    // Mark migration as complete for this project
    this.markMigrationComplete(projectId)

    return results
  }

  /**
   * Mark migration as complete for a project
   */
  static markMigrationComplete(projectId: string): void {
    const storage = new ProjectStorage(projectId)
    storage.setItem("_migration_complete", Date.now().toString())
  }

  /**
   * Check if migration was already completed for a project
   */
  static isMigrationComplete(projectId: string): boolean {
    const storage = new ProjectStorage(projectId)
    return storage.hasItem("_migration_complete")
  }

  /**
   * Get all projects with data
   */
  static getAllProjects(): string[] {
    const projects = new Set<string>()
    const prefix = "db-dashboard:"

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith(prefix)) {
        const parts = key.split(":")
        if (parts.length >= 3 && parts[1]) {
          projects.add(parts[1]) // Extract project ID
        }
      }
    }

    return Array.from(projects)
  }

  /**
   * Clean up legacy data after migration (optional)
   */
  static cleanupLegacyData(keys: string[]): void {
    keys.forEach(key => {
      // Only remove if it's not a global setting
      if (!GLOBAL_SETTINGS.includes(key)) {
        localStorage.removeItem(key)
      }
    })
  }
}

/**
 * Migration result interface
 */
export interface MigrationResult {
  migrated: string[]
  skipped: string[]
  errors: Array<{ key: string; error: string }>
}

/**
 * Keys that should remain global (not project-specific)
 */
export const GLOBAL_SETTINGS = [
  "supabase-credentials",
  "db-dashboard-sessions",
  "ai-provider",
  "ai-api-key",
]

/**
 * Keys that should be project-specific
 */
export const PROJECT_SPECIFIC_KEYS = [
  "db-dashboard-panels",
  "db-dashboard-query-history",
  "db-dashboard-data-sources",
]

/**
 * Create a project storage instance for a database connection
 */
export function createProjectStorage(
  credentials: DatabaseCredentials
): ProjectStorage {
  const projectId = generateProjectId(credentials)
  return new ProjectStorage(projectId)
}

/**
 * Auto-migrate legacy data for a project if needed
 */
export function autoMigrateLegacyData(
  credentials: DatabaseCredentials
): MigrationResult | null {
  const projectId = generateProjectId(credentials)

  // Skip if already migrated
  if (ProjectMigration.isMigrationComplete(projectId)) {
    return null
  }

  // Check if legacy data exists
  if (!ProjectMigration.hasLegacyData(PROJECT_SPECIFIC_KEYS)) {
    // No legacy data, just mark as complete
    ProjectMigration.markMigrationComplete(projectId)
    return null
  }

  // Perform migration
  return ProjectMigration.migrateLegacyData(projectId, PROJECT_SPECIFIC_KEYS)
}
