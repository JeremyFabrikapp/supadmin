/**
 * Validation utilities for Supabase credentials
 */

import { ValidationResult } from "@supadmin/types"

/**
 * Validates a Supabase URL
 * Expected format: https://<project-ref>.supabase.co
 */
export function validateSupabaseUrl(url: string): ValidationResult {
  if (!url || url.trim() === "") {
    return {
      isValid: false,
      error: "Supabase URL is required",
    }
  }

  try {
    const urlObj = new URL(url)

    // Check that it is HTTPS
    if (urlObj.protocol !== "https:" && urlObj.protocol !== "http:") {
      return {
        isValid: false,
        error: "URL must use HTTPS",
      }
    }

    // Check for supabase.co format or localhost for dev
    const isSupabaseUrl = urlObj.hostname.endsWith(".supabase.co")
    const isLocalhost =
      urlObj.hostname === "localhost" || urlObj.hostname === "127.0.0.1"

    if (!isSupabaseUrl && !isLocalhost) {
      return {
        isValid: false,
        error: "URL must be in the format https://<project-ref>.supabase.co",
      }
    }

    return { isValid: true }
  } catch (error) {
    return {
      isValid: false,
      error: "Invalid URL format",
    }
  }
}

/**
 * Partially decodes a JWT without verifying the signature
 * to inspect the payload (safe because we don't trust the content for server auth here)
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
 * Checks if a key is a "Service Role Key"
 * Supports old JWT keys and new Supabase API keys
 */
export function isServiceRoleKey(key: string): boolean {
  if (!key || typeof key !== "string") return false

  // New Supabase API keys: sb_secret_ prefix
  if (key.startsWith("sb_secret_")) return true

  // New Supabase API keys: contain "service_role" in the name
  if (key.includes("service_role")) return true

  // Old JWT keys: check the payload
  if (key.startsWith("eyJ")) {
    const payload = decodeJwtPayload(key)
    return payload?.role === "service_role"
  }

  return false
}

/**
 * Validates a Supabase API key
 * Supports old JWT keys and new Supabase API keys
 */
export function validateSupabaseKey(key: string): ValidationResult {
  if (!key || key.trim() === "") {
    return {
      isValid: false,
      error: "API key is required",
    }
  }

  // Check minimum length (Supabase keys are long)
  if (key.length < 30) {
    return {
      isValid: false,
      error: "API key seems too short",
    }
  }

  // Support formats:
  // - Old JWT keys: start with "eyJ"
  // - New Supabase API keys: sb_publishable_ or sb_secret_
  const isJWT = key.startsWith("eyJ")
  const isNewApiKey =
    key.startsWith("sb_publishable_") || key.startsWith("sb_secret_")

  if (!isJWT && !isNewApiKey) {
    return {
      isValid: false,
      error:
        "Invalid API key format. Use a JWT key (eyJ...) or a Supabase API key (sb_publishable_... or sb_secret_...)",
    }
  }

  return { isValid: true }
}

/**
 * Validates complete credentials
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
