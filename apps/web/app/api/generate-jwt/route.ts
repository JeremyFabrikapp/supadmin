/**
 * API Route: Generate Service Role JWT
 * 
 * This endpoint generates a custom JWT with service_role claim using the user's JWT secret.
 * This is a workaround for sb_secret_* keys which don't work in browsers.
 * 
 * POST /api/generate-jwt
 * Body: { jwtSecret: string, supabaseUrl: string }
 * Returns: { token: string, expiresAt: number }
 */

import { NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { jwtSecret, supabaseUrl } = body

    // Validate inputs
    if (!jwtSecret || typeof jwtSecret !== "string") {
      return NextResponse.json(
        { error: "JWT secret is required" },
        { status: 400 }
      )
    }

    if (!supabaseUrl || typeof supabaseUrl !== "string") {
      return NextResponse.json(
        { error: "Supabase URL is required" },
        { status: 400 }
      )
    }

    // Validate JWT secret length
    if (jwtSecret.length < 32) {
      return NextResponse.json(
        { error: "JWT secret seems too short (minimum 32 characters)" },
        { status: 400 }
      )
    }

    // Generate the token
    const issuer = `${supabaseUrl}/auth/v1`
    const now = Math.floor(Date.now() / 1000)
    const expiresIn = 60 * 60 * 24 * 365 * 10 // 10 years (matching Supabase defaults)
    
    const payload = {
      role: "service_role",
      iss: issuer,
      iat: now,
      exp: now + expiresIn,
    }

    const token = jwt.sign(payload, jwtSecret, {
      algorithm: "HS256",
    })

    // Verify the token works
    try {
      jwt.verify(token, jwtSecret)
    } catch (error) {
      return NextResponse.json(
        { error: "Failed to verify generated token. Check your JWT secret." },
        { status: 400 }
      )
    }

    return NextResponse.json({
      token,
      expiresAt: now + expiresIn,
      role: "service_role",
    })
  } catch (error) {
    console.error("Error generating JWT:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
