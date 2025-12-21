"use client"

/**
 * Composant pour initialiser le store au chargement de l'application
 */

import { useEffect } from "react"
import { useConnectionStore } from "@supadmin/lib/stores"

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
