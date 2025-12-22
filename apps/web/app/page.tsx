"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LandingLayout } from "../components/landing/landing-layout"
import { Hero } from "../components/landing/hero"
import { useConnectionStore } from "@supadmin/lib/stores"

export default function HomePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const { initializeFromStorage } = useConnectionStore()

  useEffect(() => {
    const checkConnection = async () => {
      // Initialize the store from localStorage
      await initializeFromStorage()

      // After initialization, check if connected
      const connected = useConnectionStore.getState().isConnected

      if (connected) {
        // Redirect to dashboard if connected
        router.push("/dashboard")
      } else {
        setIsLoading(false)
      }
    }

    checkConnection()
  }, [router, initializeFromStorage])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-32 bg-muted rounded mb-4"></div>
          <div className="h-4 w-48 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <LandingLayout>
      <Hero onConnectClick={() => router.push("/login")} />
    </LandingLayout>
  )
}
