import { NextRequest, NextResponse } from "next/server"

/**
 * API Route pour convertir SQL en endpoint REST Supabase.
 *
 * Cette route utilise @supabase/sql-to-rest pour parser le SQL et générer
 * l'endpoint REST correspondant. Le client peut ensuite exécuter cet endpoint
 * directement avec ses propres credentials.
 *
 * Avantages:
 * - Les credentials restent côté client (pas de transit serveur)
 * - Le WASM fonctionne correctement dans une API Route Next.js
 * - Le client garde le contrôle total de ses requêtes
 */
export async function POST(request: NextRequest) {
  try {
    const { processSql, renderHttp } = await import("@supabase/sql-to-rest")
    const body = await request.json()
    const { query } = body as { query: string }

    // Validation
    if (!query) {
      return NextResponse.json(
        { error: "La requête SQL est requise" },
        { status: 400 }
      )
    }

    // Parse SQL et génère l'endpoint REST
    const processed = await processSql(query)
    const httpRequest = await renderHttp(processed)

    // Retourne les informations nécessaires pour construire la requête REST
    return NextResponse.json({
      method: httpRequest.method,
      path: httpRequest.path,
      fullPath: httpRequest.fullPath,
      params: Object.fromEntries(httpRequest.params.entries()),
    })
  } catch (err: any) {
    const errorMessage =
      err.message || "Erreur lors de la conversion SQL vers REST"

    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
