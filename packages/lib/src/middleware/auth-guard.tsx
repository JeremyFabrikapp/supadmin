"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useConnectionStore } from "../stores/connection-store"

interface AuthGuardProps {
  children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { isConnected, checkSession, initializeFromStorage, updateActivity } =
    useConnectionStore()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // Initialize the store on mount
    initializeFromStorage()
    setIsChecking(false)
  }, [initializeFromStorage])

  useEffect(() => {
    if (isChecking) return

    // If not connected and trying to access a protected route
    if (!isConnected && pathname?.startsWith("/dashboard")) {
      router.push("/login")
      return
    }

    // Check session periodically
    const interval = setInterval(() => {
      if (isConnected && !checkSession()) {
        router.push("/login")
      }
    }, 60000) // Verification every minute

    // Update activity on user interactions
    const handleActivity = () => {
      if (isConnected) {
        updateActivity()
      }
    }

    window.addEventListener("mousemove", handleActivity)
    window.addEventListener("keydown", handleActivity)
    window.addEventListener("click", handleActivity)

    return () => {
      clearInterval(interval)
      window.removeEventListener("mousemove", handleActivity)
      window.removeEventListener("keydown", handleActivity)
      window.removeEventListener("click", handleActivity)
    }
  }, [isConnected, pathname, router, isChecking, checkSession, updateActivity])

  if (isChecking) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    )
  }

  // If not connected on a protected route, render nothing (redirection will happen)
  if (!isConnected && pathname?.startsWith("/dashboard")) {
    return null
  }

  return <>{children}</>
}
