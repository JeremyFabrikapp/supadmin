/**
 * Layer 3: Conversation Manager
 * High-level orchestrator that coordinates storage and thread sync
 * Provides clean API for UI components
 */

import { useCallback, useState, useEffect, useRef } from "react"
import type { ThreadMessage } from "@assistant-ui/react"
import {
  useConversationStore,
  type Conversation,
} from "./use-conversation-store"

export function useConversationManager() {
  const store = useConversationStore()
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null)
  const [conversations, setConversations] = useState<Conversation[]>([])

  // Initialize once storage is ready
  useEffect(() => {
    if (!store.isReady) return
    const currentStore = store.getStore()
    setActiveConversationId(currentStore.activeConversationId)
    setConversations(store.getAllConversations())
  }, [store.isReady])

  // Helper to refresh conversations list
  const refreshConversations = useCallback(() => {
    setConversations(store.getAllConversations())
  }, [store])

  // Load messages for a conversation
  const loadConversationMessages = useCallback(
    (conversationId: string): ThreadMessage[] => {
      const conversation = store.getConversation(conversationId)
      return conversation?.messages || []
    },
    [store]
  )

  // Save messages to a conversation (auto-creates if needed)
  const saveConversationMessages = useCallback(
    (conversationId: string, messages: ThreadMessage[]): void => {
      const conversation = store.getConversation(conversationId)

      if (!conversation) {
        // Conversation doesn't exist - create a new one and update the ID
        console.log("🆕 Auto-creating conversation on first save")
        const newId = store.createConversation(messages)
        setActiveConversationId(newId)
        refreshConversations() // Only refresh when creating new conversation
        console.log("✅ Created conversation with ID:", newId)
      } else {
        // Update existing conversation - NO refresh needed (messages don't affect list)
        store.updateConversation(conversationId, messages)
      }
    },
    [store, refreshConversations]
  )

  // Create a new conversation and switch to it
  const createNewConversation = useCallback((): string => {
    console.log("➕ Creating new conversation")
    const newId = store.createConversation([])
    setActiveConversationId(newId)
    refreshConversations()
    return newId
  }, [store, refreshConversations])

  // Switch to a different conversation
  const switchConversation = useCallback(
    (conversationId: string): boolean => {
      console.log("🔄 Switching to conversation:", conversationId)

      const conversation = store.getConversation(conversationId)
      if (!conversation) {
        console.warn("❌ Conversation not found:", conversationId)
        return false
      }

      // Update active conversation in store and state
      // The useThreadSync hook will automatically handle saving current
      // conversation and loading the new one
      store.setActiveConversation(conversationId)
      setActiveConversationId(conversationId)
      refreshConversations()

      return true
    },
    [store, refreshConversations]
  )

  // Delete a conversation
  const deleteConversation = useCallback(
    (conversationId: string): void => {
      console.log("🗑️ Deleting conversation:", conversationId)
      store.deleteConversation(conversationId)

      // If we deleted the active conversation, update state
      if (activeConversationId === conversationId) {
        const currentStore = store.getStore()
        setActiveConversationId(currentStore.activeConversationId)
      }

      refreshConversations()
    },
    [activeConversationId, store, refreshConversations]
  )

  // Get all conversations (now returns reactive state)
  const getAllConversations = useCallback((): Conversation[] => {
    return conversations
  }, [conversations])

  // Get storage statistics
  const getStorageStats = useCallback(() => {
    return store.storageStats
  }, [store.storageStats])

  // Cleanup old conversations
  const cleanupStorage = useCallback(() => {
    console.log("🧹 Cleaning up old conversations")
    return store.cleanupStorage()
  }, [store])

  // Clear all conversations
  const clearAllConversations = useCallback((): void => {
    console.log("🗑️ Clearing all conversations")
    store.clearAll()
    setActiveConversationId(null)
    refreshConversations()
  }, [store, refreshConversations])

  return {
    // State
    activeConversationId,

    // Conversation operations
    createNewConversation,
    switchConversation,
    deleteConversation,
    getAllConversations,

    // Storage operations
    getStorageStats,
    cleanupStorage,
    clearAllConversations,

    // Sync callbacks (for useThreadSync)
    loadConversationMessages,
    saveConversationMessages,
  }
}
