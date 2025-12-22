import { NextRequest, NextResponse } from "next/server"

/**
 * API Route to convert SQL to Supabase REST endpoint.
 *
 * This route uses @supabase/sql-to-rest to parse SQL and generate
 * the corresponding REST endpoint. The client can then execute this endpoint
 * directly with its own credentials.
 *
 * Advantages:
 * - Credentials remain on the client side (no server transit)
 * - WASM works correctly in a Next.js API Route
 * - The client keeps full control of its queries
 */
export async function POST(request: NextRequest) {
  try {
    const { processSql, renderHttp } = await import("@supabase/sql-to-rest")
    const body = await request.json()
    const { query } = body as { query: string }

    // Validation
    if (!query) {
      return NextResponse.json(
        { error: "SQL query is required" },
        { status: 400 }
      )
    }

    // Parse SQL and generate REST endpoint
    const processed = await processSql(query)
    const httpRequest = await renderHttp(processed)

    // Return the information needed to build the REST request
    return NextResponse.json({
      method: httpRequest.method,
      path: httpRequest.path,
      fullPath: httpRequest.fullPath,
      params: Object.fromEntries(httpRequest.params.entries()),
    })
  } catch (err: any) {
    const errorMessage =
      err.message || "Error during SQL to REST conversion"

    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
