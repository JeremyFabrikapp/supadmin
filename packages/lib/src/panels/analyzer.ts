import type { QueryAnalysis } from "@supadmin/types/panel"
import crypto from "crypto"

export type EntityType = "view" | "query" | "function"

/**
 * SQL Query Analyzer
 * Détecte la complexité d'une requête SQL pour déterminer si elle nécessite une fonction RPC
 */
export class PanelQueryAnalyzer {
  /**
   * Suggests the best entity type for a given SQL query
   */
  static suggestEntityType(sql: string): EntityType {
    const analysis = this.analyzeQuery(sql)

    // If it has aggregates, GROUP BY, or CTEs, a View is recommended
    if (analysis.isComplex) {
      return "view"
    }

    // TODO: Detect if it needs RPC/Function (e.g. parameters, PL/pgSQL logic)
    // For now, simple queries default to "query"
    return "query"
  }

  /**
   * Analyse une requête SQL et retourne ses métadonnées de complexité
   */
  static analyzeQuery(sql: string): QueryAnalysis {
    const normalizedSql = sql.toLowerCase().trim()

    // Détection des agrégations
    const aggregateFunctions = this.detectAggregateFunctions(normalizedSql)
    const hasAggregates = aggregateFunctions.length > 0

    // Détection GROUP BY
    const hasGroupBy = /\bgroup\s+by\b/i.test(normalizedSql)

    // Détection JOINs
    const hasJoins = /\b(inner|left|right|full|cross)\s+join\b/i.test(
      normalizedSql
    )

    // Détection CTEs (Common Table Expressions)
    const hasCTEs = /\bwith\s+\w+\s+as\s*\(/i.test(normalizedSql)

    // Détection sous-requêtes
    const hasSubqueries = this.detectSubqueries(normalizedSql)

    // Détection des tables
    const tables = this.extractTables(normalizedSql)

    // Calcul de la complexité globale
    const complexity = this.calculateComplexity({
      hasAggregates,
      hasGroupBy,
      hasJoins,
      hasCTEs,
      hasSubqueries,
      tableCount: tables.length,
    })

    // Une requête est complexe si elle nécessite RPC (agrégations ou GROUP BY)
    const isComplex = hasAggregates || hasGroupBy || hasCTEs

    return {
      isComplex,
      hasAggregates,
      hasGroupBy,
      hasJoins,
      hasCTEs,
      hasSubqueries,
      aggregateFunctions,
      tables,
      complexity,
    }
  }

  /**
   * Détecte les fonctions d'agrégation dans la requête
   */
  private static detectAggregateFunctions(sql: string): string[] {
    const aggregates = [
      "count",
      "sum",
      "avg",
      "min",
      "max",
      "array_agg",
      "string_agg",
      "json_agg",
      "jsonb_agg",
      "bool_and",
      "bool_or",
      "every",
    ]

    const found: string[] = []
    const regex = new RegExp(`\\b(${aggregates.join("|")})\\s*\\(`, "gi")
    let match

    while ((match = regex.exec(sql)) !== null) {
      const func = match[1]?.toLowerCase()
      if (func && !found.includes(func)) {
        found.push(func)
      }
    }

    return found
  }

  /**
   * Détecte les sous-requêtes
   */
  private static detectSubqueries(sql: string): boolean {
    // Recherche de SELECT dans des parenthèses (hors CTEs)
    const withoutCTEs = sql.replace(/\bwith\s+\w+\s+as\s*\([^)]+\)/gi, "")
    return /\(\s*select\b/i.test(withoutCTEs)
  }

  /**
   * Extrait les noms de tables de la requête
   */
  private static extractTables(sql: string): string[] {
    const tables: string[] = []

    // Recherche après FROM
    const fromMatch = sql.match(/\bfrom\s+([a-z_][a-z0-9_]*)/i)
    if (fromMatch?.[1]) {
      tables.push(fromMatch[1])
    }

    // Recherche après JOIN
    const joinMatches = sql.matchAll(
      /\b(?:inner|left|right|full|cross)?\s*join\s+([a-z_][a-z0-9_]*)/gi
    )
    for (const match of joinMatches) {
      const table = match[1]?.toLowerCase()
      if (table && !tables.includes(table)) {
        tables.push(table)
      }
    }

    return tables
  }

  /**
   * Calcule le niveau de complexité de la requête
   */
  private static calculateComplexity(params: {
    hasAggregates: boolean
    hasGroupBy: boolean
    hasJoins: boolean
    hasCTEs: boolean
    hasSubqueries: boolean
    tableCount: number
  }): "simple" | "moderate" | "complex" {
    const {
      hasAggregates,
      hasGroupBy,
      hasJoins,
      hasCTEs,
      hasSubqueries,
      tableCount,
    } = params

    // Complexe : Agrégations, GROUP BY, ou CTEs
    if (hasAggregates || hasGroupBy || hasCTEs) {
      return "complex"
    }

    // Modérée : JOINs multiples ou sous-requêtes
    if ((hasJoins && tableCount > 2) || hasSubqueries) {
      return "moderate"
    }

    // Simple : SELECT basique
    return "simple"
  }

  /**
   * Génère un hash SHA-256 de la requête pour détecter les modifications
   */
  static hashQuery(sql: string): string {
    const normalized = sql.trim().replace(/\s+/g, " ").toLowerCase()
    return crypto.createHash("sha256").update(normalized).digest("hex")
  }

  /**
   * Vérifie si une requête a changé par rapport à son hash précédent
   */
  static hasQueryChanged(currentSql: string, previousHash: string): boolean {
    const currentHash = this.hashQuery(currentSql)
    return currentHash !== previousHash
  }
}
