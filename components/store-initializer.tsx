"use client"

/**
 * Composant pour initialiser le store au chargement de l'application
 */

import { useEffect } from "react"
import { useConnectionStore } from "../lib/stores/connection-store"

export function StoreInitializer() {
  const initializeFromStorage = useConnectionStore(
    state => state.initializeFromStorage
  )

  useEffect(() => {
    // Initialise le store depuis le localStorage au montage du composant
    initializeFromStorage()
  }, [initializeFromStorage])

  // Ce composant ne rend rien
  return null
}
