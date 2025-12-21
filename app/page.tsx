"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LandingLayout } from "../components/landing/landing-layout"
import { Hero } from "../components/landing/hero"
import { Problems } from "../components/landing/problems"
import { UseCases } from "../components/landing/use-cases"
import { Features } from "../components/landing/features"
import { Security } from "../components/landing/security"
import { Footer } from "../components/landing/footer"
import { ConnectionForm } from "../components/connection-form"
import { useConnectionStore } from "../lib/stores/connection-store"

export default function HomePage() {
  const router = useRouter()
  const [showConnectionModal, setShowConnectionModal] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const { isConnected, initializeFromStorage } = useConnectionStore()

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
      <Problems />
      <UseCases />
      <Features />
      <Security />
      <Footer />
    </LandingLayout>
  )
}
