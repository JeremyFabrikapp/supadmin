/**
 * Utilitaires de validation pour les credentials Supabase
 */

import type { ValidationResult } from "../../types/connection.types"

/**
 * Valide une URL Supabase
 * Format attendu: https://<project-ref>.supabase.co
 */
export function validateSupabaseUrl(url: string): ValidationResult {
  if (!url || url.trim() === "") {
    return {
      isValid: false,
      error: "L'URL Supabase est requise",
    }
  }

  try {
    const urlObj = new URL(url)

    // Vérifie que c'est bien HTTPS
    if (urlObj.protocol !== "https:" && urlObj.protocol !== "http:") {
      return {
        isValid: false,
        error: "L'URL doit utiliser HTTPS",
      }
    }

    // Vérifie le format supabase.co ou localhost pour dev
    const isSupabaseUrl = urlObj.hostname.endsWith(".supabase.co")
    const isLocalhost =
      urlObj.hostname === "localhost" || urlObj.hostname === "127.0.0.1"

    if (!isSupabaseUrl && !isLocalhost) {
      return {
        isValid: false,
        error: "L'URL doit être au format https://<project-ref>.supabase.co",
      }
    }

    return { isValid: true }
  } catch (error) {
    return {
      isValid: false,
      error: "Format d'URL invalide",
    }
  }
}

/**
 * Décode partiellement un JWT sans vérifier la signature
 * pour inspecter le payload (safe car on ne fait pas confiance au contenu pour l'auth serveur ici)
 */
function decodeJwtPayload(token: string): any {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return null
    const base64Url = parts[1]
    if (!base64Url) return null
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/")
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)
        })
        .join("")
    )
    return JSON.parse(jsonPayload)
  } catch (e) {
    return null
  }
}

/**
 * Vérifie si une clé est une "Service Role Key"
 * Support des anciennes clés JWT et nouvelles clés API Supabase
 */
export function isServiceRoleKey(key: string): boolean {
  if (!key || typeof key !== "string") return false

  // Nouvelles clés API Supabase : préfixe sb_secret_
  if (key.startsWith("sb_secret_")) return true

  // Nouvelles clés API Supabase : contiennent "service_role" dans le nom
  if (key.includes("service_role")) return true

  // Anciennes clés JWT : vérifier le payload
  if (key.startsWith("eyJ")) {
    const payload = decodeJwtPayload(key)
    return payload?.role === "service_role"
  }

  return false
}

/**
 * Valide une clé API Supabase
 * Support des anciennes clés JWT et nouvelles clés API Supabase
 */
export function validateSupabaseKey(key: string): ValidationResult {
  if (!key || key.trim() === "") {
    return {
      isValid: false,
      error: "La clé API est requise",
    }
  }

  // Vérifie la longueur minimale (les clés Supabase sont longues)
  if (key.length < 30) {
    return {
      isValid: false,
      error: "La clé API semble trop courte",
    }
  }

  // Support des formats :
  // - Anciennes clés JWT : commencent par "eyJ"
  // - Nouvelles clés API Supabase : sb_publishable_ ou sb_secret_
  const isJWT = key.startsWith("eyJ")
  const isNewApiKey =
    key.startsWith("sb_publishable_") || key.startsWith("sb_secret_")

  if (!isJWT && !isNewApiKey) {
    return {
      isValid: false,
      error:
        "Format de clé API invalide. Utilisez une clé JWT (eyJ...) ou une clé API Supabase (sb_publishable_... ou sb_secret_...)",
    }
  }

  return { isValid: true }
}

/**
 * Valide les credentials complets
 */
export function validateCredentials(
  url: string,
  apiKey: string
): ValidationResult {
  const urlValidation = validateSupabaseUrl(url)
  if (!urlValidation.isValid) {
    return urlValidation
  }

  const keyValidation = validateSupabaseKey(apiKey)
  if (!keyValidation.isValid) {
    return keyValidation
  }

  return { isValid: true }
}
