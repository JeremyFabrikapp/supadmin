import { Pool, QueryResult, QueryResultRow } from "pg"
import dns from "dns"

if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder("ipv4first")
}

/**
 * Configuration de sécurité pour les connexions PostgreSQL temporaires
 */
export interface PostgresSecurityConfig {
  connectionString?: string
  host: string
  port: number
  database: string
  user: string
  password: string
  ssl?: boolean
  connectionTimeoutMillis?: number
  statementTimeoutMillis?: number
}

/**
 * Classe utilitaire pour gérer les connexions PostgreSQL sécurisées et éphémères
 *
 * Principes de sécurité:
 * - Connexions temporaires uniquement (jamais de stockage du mot de passe)
 * - Timeout strict sur les connexions et requêtes
 * - Validation SQL stricte (whitelist)
 * - Fermeture garantie des connexions
 */
export class SecurePostgresConnection {
  private pool: Pool | null = null
  private readonly config: PostgresSecurityConfig
  private readonly DEFAULT_CONNECTION_TIMEOUT = 5000 // 5 secondes
  private readonly DEFAULT_STATEMENT_TIMEOUT = 10000 // 10 secondes

  constructor(config: PostgresSecurityConfig) {
    this.config = {
      ...config,
      connectionTimeoutMillis:
        config.connectionTimeoutMillis ?? this.DEFAULT_CONNECTION_TIMEOUT,
      statementTimeoutMillis:
        config.statementTimeoutMillis ?? this.DEFAULT_STATEMENT_TIMEOUT,
    }
  }

  /**
   * Crée une connexion temporaire sécurisée
   */
  async connect(): Promise<void> {
    if (this.pool) {
      throw new Error("Connection already established")
    }

    const poolConfig: any = {
      ssl: this.config.ssl ? { rejectUnauthorized: false } : false,
      max: 1, // Une seule connexion pour l'opération
      idleTimeoutMillis: this.config.connectionTimeoutMillis,
      connectionTimeoutMillis: this.config.connectionTimeoutMillis,
    }

    // Prioritize individual fields over connectionString for better reliability
    // with special characters in passwords
    if (this.config.host && this.config.user && this.config.password) {
      poolConfig.host = this.config.host
      poolConfig.port = this.config.port
      poolConfig.database = this.config.database
      poolConfig.user = this.config.user
      poolConfig.password = this.config.password
    } else if (this.config.connectionString) {
      poolConfig.connectionString = this.config.connectionString
    } else {
      throw new Error("Missing connection configuration (host/user/password or connectionString)")
    }

    this.pool = new Pool(poolConfig)

    // Test de connexion
    try {
      const client = await this.pool.connect()
      await client.query(
        `SET statement_timeout = ${this.config.statementTimeoutMillis}`
      )
      client.release()
    } catch (error) {
      await this.disconnect()
      throw new Error(
        `Failed to connect to PostgreSQL: ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }

  /**
   * Ferme la connexion et nettoie les ressources
   */
  async disconnect(): Promise<void> {
    if (this.pool) {
      try {
        await this.pool.end()
      } catch (error) {
        console.error("Error closing pool:", error)
      } finally {
        this.pool = null
      }
    }
  }

  /**
   * Exécute une requête avec validation de sécurité
   */
  async executeQuery<T extends QueryResultRow = any>(
    sql: string,
    validator?: (sql: string) => boolean
  ): Promise<QueryResult<T>> {
    if (!this.pool) {
      throw new Error("Not connected. Call connect() first.")
    }

    // Validation SQL si un validateur est fourni
    if (validator && !validator(sql)) {
      throw new Error("SQL query failed security validation")
    }

    const client = await this.pool.connect()
    try {
      const result = await client.query<T>(sql)
      return result
    } finally {
      client.release()
    }
  }

  /**
   * Vérifie si une fonction existe
   */
  async functionExists(functionName: string): Promise<boolean> {
    const result = await this.executeQuery<{ exists: boolean }>(`
      SELECT EXISTS (
        SELECT 1
        FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public'
        AND p.proname = '${this.sanitizeFunctionName(functionName)}'
      ) AS exists
    `)
    return result.rows[0]?.exists ?? false
  }

  /**
   * Liste toutes les fonctions RPC du panel
   */
  async listPanelFunctions(): Promise<
    Array<{ name: string; created_at: Date | null }>
  > {
    const result = await this.executeQuery<{
      name: string
      created_at: Date | null
    }>(`
      SELECT
        p.proname AS name,
        NULL AS created_at
      FROM pg_proc p
      JOIN pg_namespace n ON p.pronamespace = n.oid
      WHERE n.nspname = 'public'
      AND p.proname LIKE 'supadmin_panel_%'
      ORDER BY p.proname
    `)
    return result.rows
  }

  /**
   * Supprime une fonction RPC
   */
  async dropFunction(functionName: string): Promise<void> {
    const sanitizedName = this.sanitizeFunctionName(functionName)
    await this.executeQuery(`DROP FUNCTION IF EXISTS ${sanitizedName}()`)
  }

  /**
   * Nettoie un nom de fonction pour éviter l'injection SQL
   */
  private sanitizeFunctionName(name: string): string {
    // Vérifie que le nom respecte le format supadmin_panel_*
    if (!/^supadmin_panel_[a-z0-9_]+$/.test(name)) {
      throw new Error("Invalid function name format")
    }
    return name
  }

  /**
   * Vérifie si une vue existe
   */
  async viewExists(viewName: string): Promise<boolean> {
    const result = await this.executeQuery<{ exists: boolean }>(`
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.views
        WHERE table_schema = 'public'
        AND table_name = '${this.sanitizeViewName(viewName)}'
      ) AS exists
    `)
    return result.rows[0]?.exists ?? false
  }

  /**
   * Liste toutes les vues publiques avec informations RLS
   */
  async listViews(): Promise<
    Array<{
      name: string
      description: string | null
      rls_enabled: boolean
      rls_forced: boolean
      policy_count: number
      security_invoker: boolean
      policies_sql: string | null
    }>
  > {
    const result = await this.executeQuery<{
      name: string
      description: string | null
      rls_enabled: boolean
      rls_forced: boolean
      policy_count: number
      security_invoker: boolean
      policies_sql: string | null
    }>(`
      SELECT
        v.table_name AS name,
        obj_description(vc.oid) AS description,
        COALESCE(
          (SELECT bool_or(t.relrowsecurity)
           FROM information_schema.view_table_usage vtu
           JOIN pg_class t ON t.relname = vtu.table_name
           JOIN pg_namespace tn ON t.relnamespace = tn.oid
           WHERE vtu.view_schema = 'public'
           AND vtu.view_name = v.table_name
           AND vtu.table_schema = 'public'
           AND tn.nspname = 'public'),
          false
        ) AS rls_enabled,
        COALESCE(
          (SELECT bool_or(t.relforcerowsecurity)
           FROM information_schema.view_table_usage vtu
           JOIN pg_class t ON t.relname = vtu.table_name
           JOIN pg_namespace tn ON t.relnamespace = tn.oid
           WHERE vtu.view_schema = 'public'
           AND vtu.view_name = v.table_name
           AND vtu.table_schema = 'public'
           AND tn.nspname = 'public'),
          false
        ) AS rls_forced,
        COALESCE(
          (SELECT COUNT(DISTINCT p.*)::integer
           FROM information_schema.view_table_usage vtu
           JOIN pg_class t ON t.relname = vtu.table_name
           JOIN pg_namespace tn ON t.relnamespace = tn.oid
           JOIN pg_policy p ON p.polrelid = t.oid
           WHERE vtu.view_schema = 'public'
           AND vtu.view_name = v.table_name
           AND vtu.table_schema = 'public'
           AND tn.nspname = 'public'),
          0
        )::integer AS policy_count,
        COALESCE(
          'security_invoker=true' = ANY(vc.reloptions) OR 'security_invoker=on' = ANY(vc.reloptions),
          false
        ) AS security_invoker,
        (SELECT string_agg(
           'CREATE POLICY "' || pol.polname || '"' ||
           ' ON ' || nsp.nspname || '.' || rel.relname ||
           CASE
               WHEN pol.polpermissive = true THEN ' AS PERMISSIVE'
               ELSE ' AS RESTRICTIVE'
           END ||
           ' FOR ' || CASE pol.polcmd
                       WHEN 'r' THEN 'SELECT'
                       WHEN 'a' THEN 'INSERT'
                       WHEN 'w' THEN 'UPDATE'
                       WHEN 'd' THEN 'DELETE'
                       WHEN '*' THEN 'ALL'
                       ELSE pol.polcmd::text
                   END ||
           CASE
               WHEN pol.polroles IS NULL OR array_length(pol.polroles, 1) = 0 THEN ' TO public'
               ELSE ' TO authenticated'
           END ||
           CASE
               WHEN pg_get_expr(pol.polqual, pol.polrelid) IS NOT NULL
               THEN ' USING (' || pg_get_expr(pol.polqual, pol.polrelid) || ')'
               ELSE ''
           END ||
           CASE
               WHEN pg_get_expr(pol.polwithcheck, pol.polrelid) IS NOT NULL
               THEN ' WITH CHECK (' || pg_get_expr(pol.polwithcheck, pol.polrelid) || ')'
               ELSE ''
           END ||
           ';',
           E'\n\n'
         )
         FROM information_schema.view_table_usage vtu
         JOIN pg_class rel ON rel.relname = vtu.table_name
         JOIN pg_namespace nsp ON rel.relnamespace = nsp.oid
         JOIN pg_policy pol ON pol.polrelid = rel.oid
         WHERE vtu.view_schema = 'public'
         AND vtu.view_name = v.table_name
         AND vtu.table_schema = 'public'
         AND nsp.nspname = 'public'
        ) AS policies_sql
      FROM information_schema.views v
      JOIN pg_class vc ON vc.relname = v.table_name
      JOIN pg_namespace vn ON vc.relnamespace = vn.oid
      WHERE v.table_schema = 'public'
      AND vn.nspname = 'public'
      ORDER BY v.table_name
    `)
    return result.rows
  }

  /**
   * Crée une vue SQL
   */
  async createView(
    viewName: string,
    query: string,
    description?: string
  ): Promise<void> {
    const sanitizedName = this.sanitizeViewName(viewName)

    // Validate the query first
    if (!SQLValidators.isCreateViewOnly(query)) {
      throw new Error("Invalid SQL: Only CREATE VIEW statements are allowed")
    }

    // Construct a single transaction to ensure atomicity and security
    const transactionSql = `
      BEGIN;
      ${query};
      REVOKE ALL ON "${sanitizedName}" FROM PUBLIC;
      GRANT ALL ON "${sanitizedName}" TO service_role;
      ${description ? `COMMENT ON VIEW "${sanitizedName}" IS '${this.sanitizeComment(description)}';` : ""}
      COMMIT;
    `

    // Execute the transaction without further validation (we validated the user part already)
    await this.executeQuery(transactionSql)
  }

  /**
   * Crée une fonction RPC de manière sécurisée
   */
  async createFunction(
    functionName: string,
    functionSql: string
  ): Promise<void> {
    const sanitizedName = this.sanitizeFunctionName(functionName)

    // Validate the function SQL first
    if (!SQLValidators.isCreateFunctionOnly(functionSql)) {
      throw new Error(
        "Invalid SQL: Only CREATE FUNCTION statements are allowed"
      )
    }

    // Construct a single transaction to ensure atomicity and security
    const transactionSql = `
      BEGIN;
      ${functionSql};
      REVOKE ALL ON FUNCTION "${sanitizedName}"() FROM PUBLIC;
      GRANT ALL ON FUNCTION "${sanitizedName}"() TO service_role;
      COMMIT;
    `

    // Execute the transaction
    await this.executeQuery(transactionSql)
  }

  /**
   * Supprime une vue
   */
  async dropView(viewName: string): Promise<void> {
    const sanitizedName = this.sanitizeViewName(viewName)
    await this.executeQuery(`DROP VIEW IF EXISTS ${sanitizedName}`)
  }

  /**
   * Nettoie un nom de vue pour éviter l'injection SQL
   */
  private sanitizeViewName(name: string): string {
    // Vérifie que le nom est valide (lettres, chiffres, underscores)
    if (!/^[a-z][a-z0-9_]*$/.test(name)) {
      throw new Error("Invalid view name format")
    }
    return name
  }

  /**
   * Nettoie un commentaire pour éviter l'injection SQL
   */
  private sanitizeComment(comment: string): string {
    // Échappe les quotes simples
    return comment.replace(/'/g, "''")
  }
}

/**
 * Validateurs SQL pour les différentes opérations
 */
export class SQLValidators {
  /**
   * Valide que le SQL est une opération CREATE FUNCTION uniquement
   * Accepte DROP FUNCTION IF EXISTS suivi de CREATE OR REPLACE FUNCTION
   */
  static isCreateFunctionOnly(sql: string): boolean {
    const normalized = sql.trim().toUpperCase()

    // Accepter les patterns valides :
    // 1. DROP FUNCTION IF EXISTS ... suivi de CREATE OR REPLACE FUNCTION
    // 2. CREATE OR REPLACE FUNCTION seul
    // 3. CREATE FUNCTION seul
    const hasValidStart =
      normalized.includes("CREATE OR REPLACE FUNCTION") ||
      normalized.includes("CREATE FUNCTION") ||
      (normalized.includes("DROP FUNCTION IF EXISTS") &&
        normalized.includes("CREATE OR REPLACE FUNCTION"))

    if (!hasValidStart) {
      return false
    }

    // Ne doit pas contenir d'autres opérations dangereuses
    const forbidden = [
      "DROP TABLE",
      "DROP DATABASE",
      "DROP SCHEMA",
      "TRUNCATE",
      "DELETE FROM",
      "UPDATE ",
      "INSERT INTO",
      "ALTER TABLE",
      "ALTER DATABASE",
      "GRANT ALL",
      "REVOKE ALL",
    ]

    for (const pattern of forbidden) {
      if (normalized.includes(pattern)) {
        return false
      }
    }

    // Autoriser DROP FUNCTION (uniquement IF EXISTS)
    if (normalized.includes("DROP FUNCTION")) {
      if (!normalized.includes("DROP FUNCTION IF EXISTS")) {
        return false // DROP FUNCTION sans IF EXISTS n'est pas autorisé
      }
    }

    // Doit contenir les éléments essentiels d'une fonction
    const requiredElements = ["FUNCTION", "RETURNS", "LANGUAGE", "AS $$", "$$"]

    for (const element of requiredElements) {
      if (!normalized.includes(element)) {
        return false
      }
    }

    return true
  }

  /**
   * Valide que le SQL est une opération SELECT simple (vérification/liste)
   */
  static isReadOnlyQuery(sql: string): boolean {
    const normalized = sql.trim().toUpperCase()

    // Doit commencer par SELECT
    if (!normalized.startsWith("SELECT")) {
      return false
    }

    // Ne doit contenir aucune modification
    const forbidden = [
      "INSERT",
      "UPDATE",
      "DELETE",
      "DROP",
      "TRUNCATE",
      "ALTER",
      "CREATE",
      "GRANT",
      "REVOKE",
    ]

    for (const pattern of forbidden) {
      if (
        normalized.includes(` ${pattern} `) ||
        normalized.includes(` ${pattern}(`)
      ) {
        return false
      }
    }

    return true
  }

  /**
   * Valide que le SQL est une opération DROP FUNCTION uniquement
   */
  static isDropFunctionOnly(sql: string): boolean {
    const normalized = sql.trim().toUpperCase()

    // Doit commencer par DROP FUNCTION
    if (!normalized.startsWith("DROP FUNCTION")) {
      return false
    }

    // Ne doit contenir qu'une seule instruction
    if (normalized.split(";").filter(s => s.trim()).length > 1) {
      return false
    }

    return true
  }

  /**
   * Valide que le SQL est une opération CREATE VIEW uniquement
   */
  static isCreateViewOnly(sql: string): boolean {
    const normalized = sql.trim().toUpperCase()

    // Accepter les patterns valides :
    // 1. CREATE OR REPLACE VIEW
    // 2. CREATE VIEW
    const hasValidStart =
      normalized.includes("CREATE OR REPLACE VIEW") ||
      normalized.includes("CREATE VIEW")

    if (!hasValidStart) {
      return false
    }

    // Ne doit pas contenir d'autres opérations dangereuses
    const forbidden = [
      "DROP TABLE",
      "DROP DATABASE",
      "DROP SCHEMA",
      "DROP FUNCTION",
      "TRUNCATE",
      "DELETE FROM",
      "UPDATE ",
      "INSERT INTO",
      "ALTER TABLE",
      "ALTER DATABASE",
      "GRANT ALL",
      "REVOKE ALL",
    ]

    for (const pattern of forbidden) {
      if (normalized.includes(pattern)) {
        return false
      }
    }

    // Doit contenir AS suivi de SELECT (avec ou sans espaces/retours à la ligne)
    // Normalise les espaces et retours à la ligne
    const normalizedSpaces = normalized.replace(/\s+/g, " ")
    if (
      !normalizedSpaces.includes("AS SELECT") &&
      !normalizedSpaces.includes("AS WITH")
    ) {
      return false
    }

    return true
  }

  /**
   * Valide que le SQL est une opération DROP VIEW uniquement
   */
  static isDropViewOnly(sql: string): boolean {
    const normalized = sql.trim().toUpperCase()

    // Doit commencer par DROP VIEW
    if (!normalized.startsWith("DROP VIEW")) {
      return false
    }

    // Ne doit contenir qu'une seule instruction
    if (normalized.split(";").filter(s => s.trim()).length > 1) {
      return false
    }

    return true
  }
}

/**
 * Wrapper pour exécuter une opération PostgreSQL avec gestion automatique de la connexion
 */
export async function withSecureConnection<T>(
  config: PostgresSecurityConfig,
  operation: (conn: SecurePostgresConnection) => Promise<T>
): Promise<T> {
  const conn = new SecurePostgresConnection(config)

  try {
    await conn.connect()
    return await operation(conn)
  } finally {
    await conn.disconnect()
  }
}
