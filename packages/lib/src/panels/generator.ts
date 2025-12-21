import type { PanelRpcFunction } from "@supadmin/types"
import { PanelQueryAnalyzer } from "./analyzer"

/**
 * RPC Function Generator
 * Génère des fonctions PostgreSQL pour exécuter des requêtes complexes
 */
export class RpcFunctionGenerator {
  /**
   * Génère une fonction RPC complète pour un panel
   */
  static generateRpcFunction(panelId: string, query: string): PanelRpcFunction {
    const functionName = this.generateFunctionName(panelId)
    const hash = PanelQueryAnalyzer.hashQuery(query)
    const sql = this.generateFunctionSQL(functionName, query)

    return {
      name: functionName,
      sql,
      hash,
      status: "pending",
      createdAt: Date.now(),
    }
  }

  /**
   * Génère le nom de la fonction RPC
   * Format: supadmin_panel_{panel_id}
   */
  private static generateFunctionName(panelId: string): string {
    // Nettoyer le panel ID pour avoir un nom de fonction valide
    const cleanId = panelId.replace(/[^a-z0-9_]/gi, "_").toLowerCase()
    return `supadmin_panel_${cleanId}`
  }

  /**
   * Génère le script SQL complet de la fonction PostgreSQL
   */
  private static generateFunctionSQL(
    functionName: string,
    query: string
  ): string {
    // Template de fonction PostgreSQL sécurisée
    return `-- ====================================
-- Panel RPC Function: ${functionName}
-- Generated: ${new Date().toISOString()}
-- ====================================

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS ${functionName}();

-- Create new function
CREATE OR REPLACE FUNCTION ${functionName}()
RETURNS TABLE(result jsonb)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT jsonb_agg(row_to_json(t))
  FROM (
    ${this.indentQuery(query, 4)}
  ) t;
END;
$$;

-- Add function comment
COMMENT ON FUNCTION ${functionName}() IS 
  'Auto-generated RPC function for dashboard panel. 
   Query: ${this.escapeComment(query.substring(0, 100))}...';

-- ====================================
-- Installation Instructions:
-- 1. Copy this entire script
-- 2. Open Supabase SQL Editor
-- 3. Paste and execute
-- 4. Confirm function created successfully
-- ====================================
`
  }

  /**
   * Indente une requête SQL pour l'insérer dans la fonction
   */
  private static indentQuery(query: string, spaces: number): string {
    const indent = " ".repeat(spaces)
    return query
      .trim()
      .split("\n")
      .map(line => indent + line)
      .join("\n")
  }

  /**
   * Échappe les caractères spéciaux pour les commentaires SQL
   */
  private static escapeComment(text: string): string {
    return text.replace(/'/g, "''").replace(/\n/g, " ")
  }

  /**
   * Génère le script de suppression de la fonction
   */
  static generateDropScript(functionName: string): string {
    return `-- Drop function: ${functionName}
DROP FUNCTION IF EXISTS ${functionName}();`
  }

  /**
   * Génère le script de vérification de la fonction
   */
  static generateCheckScript(functionName: string): string {
    return `-- Check if function exists: ${functionName}
SELECT EXISTS (
  SELECT 1
  FROM pg_proc p
  JOIN pg_namespace n ON p.pronamespace = n.oid
  WHERE n.nspname = 'public'
  AND p.proname = '${functionName}'
) AS function_exists;`
  }

  /**
   * Met à jour une fonction existante avec une nouvelle requête
   */
  static updateRpcFunction(
    existingFunction: PanelRpcFunction,
    newQuery: string
  ): PanelRpcFunction {
    const newHash = PanelQueryAnalyzer.hashQuery(newQuery)

    // Si la requête n'a pas changé, retourner la fonction existante
    if (newHash === existingFunction.hash) {
      return existingFunction
    }

    // Générer une nouvelle fonction avec status "outdated"
    const newSql = this.generateFunctionSQL(existingFunction.name, newQuery)

    return {
      ...existingFunction,
      sql: newSql,
      hash: newHash,
      status: "outdated",
      updatedAt: Date.now(),
    }
  }

  /**
   * Génère un exemple d'appel de la fonction pour les tests
   */
  static generateTestQuery(functionName: string): string {
    return `-- Test function: ${functionName}
SELECT * FROM ${functionName}();`
  }
}
