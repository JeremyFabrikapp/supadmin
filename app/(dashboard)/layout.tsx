"use client"

/**
 * Layout pour les pages du dashboard
 * Assure que l'utilisateur est connecté avant d'accéder aux pages
 */

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useConnectionStore } from "../../lib/stores/connection-store"
import { ProjectProvider } from "../../lib/contexts/project-context"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { isConnected, initializeFromStorage } = useConnectionStore()
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    // Initialiser le store au chargement
    const init = async () => {
      await initializeFromStorage()
      setIsInitialized(true)
    }

    init()
  }, [initializeFromStorage])

  useEffect(() => {
    // Redirige vers login si non connecté (mais seulement après l'initialisation)
    if (isInitialized && !isConnected) {
      router.push("/login")
    }
  }, [isConnected, isInitialized, router])

  // Affiche un loader pendant l'initialisation
  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    )
  }

  // Affiche rien si non connecté (redirection en cours)
  if (!isConnected) {
    return null
  }

  return <ProjectProvider>{children}</ProjectProvider>
}
