/**
 * JWT Generation utilities for forging service_role tokens
 * 
 * This is a workaround for the sb_secret_* browser limitation.
 * When users have sb_secret_* keys (which only work server-side), 
 * they can provide their JWT secret to generate custom JWTs with 
 * service_role claims that work in the browser.
 */

import jwt from "jsonwebtoken"

export interface JWTPayload {
  role: "service_role" | "anon" | "authenticated"
  iss?: string
  iat?: number
  exp?: number
  sub?: string
  aud?: string
}

/**
 * Generates a service_role JWT token using the project's JWT secret
 * 
 * @param jwtSecret - The JWT secret from Supabase project settings
 * @param supabaseUrl - The Supabase project URL (used for iss claim)
 * @param expiresIn - Token expiration time (default: 10 years for compatibility)
 * @returns A signed JWT token with service_role claim
 */
export function generateServiceRoleToken(
  jwtSecret: string,
  supabaseUrl: string,
  expiresIn: string | number = "10y"
): string {
  // Extract project ref from URL for issuer claim
  const issuer = `${supabaseUrl}/auth/v1`
  
  const payload: JWTPayload = {
    role: "service_role",
    iss: issuer,
    iat: Math.floor(Date.now() / 1000),
  }

  return jwt.sign(payload, jwtSecret, {
    algorithm: "HS256",
    expiresIn: expiresIn as string | number,
  } as jwt.SignOptions)
}

/**
 * Validates a JWT secret by attempting to decode a token with it
 * 
 * @param jwtSecret - The JWT secret to validate
 * @param sampleToken - A sample JWT token to test with (optional)
 * @returns True if the secret can decode tokens, false otherwise
 */
export function validateJWTSecret(
  jwtSecret: string,
  sampleToken?: string
): boolean {
  if (!jwtSecret || jwtSecret.length < 32) {
    return false
  }

  // If no sample token provided, generate a test token and verify it
  if (!sampleToken) {
    try {
      const testToken = jwt.sign({ test: true }, jwtSecret, {
        algorithm: "HS256",
      })
      jwt.verify(testToken, jwtSecret)
      return true
    } catch {
      return false
    }
  }

  // Try to verify the provided sample token
  try {
    jwt.verify(sampleToken, jwtSecret)
    return true
  } catch {
    return false
  }
}

/**
 * Decodes a JWT without verification to inspect its payload
 * 
 * @param token - The JWT token to decode
 * @returns The decoded payload or null if invalid
 */
export function decodeJWTPayload(token: string): JWTPayload | null {
  try {
    const decoded = jwt.decode(token)
    return decoded as JWTPayload
  } catch {
    return null
  }
}
