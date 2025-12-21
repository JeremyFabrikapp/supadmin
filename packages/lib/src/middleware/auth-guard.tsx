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
    // Initialise le store au montage
    initializeFromStorage()
    setIsChecking(false)
  }, [initializeFromStorage])

  useEffect(() => {
    if (isChecking) return

    // Si on n'est pas connecté et qu'on essaie d'accéder à une route protégée
    if (!isConnected && pathname?.startsWith("/dashboard")) {
      router.push("/login")
      return
    }

    // Vérifie la session périodiquement
    const interval = setInterval(() => {
      if (isConnected && !checkSession()) {
        router.push("/login")
      }
    }, 60000) // Vérification toutes les minutes

    // Met à jour l'activité sur les interactions utilisateur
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

  // Si non connecté sur une route protégée, on ne rend rien (la redirection va se faire)
  if (!isConnected && pathname?.startsWith("/dashboard")) {
    return null
  }

  return <>{children}</>
}
