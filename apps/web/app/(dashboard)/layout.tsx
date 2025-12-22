"use client"

/**
 * Dashboard layout
 * Ensures user is connected before accessing pages
 */

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useConnectionStore } from "@supadmin/lib/stores"
import { ProjectProvider } from "@supadmin/lib/contexts"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { isConnected, initializeFromStorage } = useConnectionStore()
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    // Initialize the store on load
    const init = async () => {
      await initializeFromStorage()
      setIsInitialized(true)
    }

    init()
  }, [initializeFromStorage])

  useEffect(() => {
    // Redirect to login if not connected (only after initialization)
    if (isInitialized && !isConnected) {
      router.push("/login")
    }
  }, [isConnected, isInitialized, router])

  // Show a loader during initialization
  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Show nothing if not connected (redirection in progress)
  if (!isConnected) {
    return null
  }

  return <ProjectProvider>{children}</ProjectProvider>
}
